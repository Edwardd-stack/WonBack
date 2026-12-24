import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { addDays, toKstDate } from '@wonback/wage-engine';
import { Model } from 'mongoose';
import { ACTIVE_STATUSES } from '../../wonback-api/src/components/case/case-status.js';
import { getNextExpireAt } from '../../wonback-api/src/components/wage-calculation/calculation.js';
import { DEADLINE_REMINDER_DAYS, OPEN_SHIFT_REMINDER_HOURS } from '../../wonback-api/src/libs/config.js';
import type { Case } from '../../wonback-api/src/libs/dto/case/case.js';
import type { Member } from '../../wonback-api/src/libs/dto/member/member.js';
import type { Notification } from '../../wonback-api/src/libs/dto/notification/notification.js';
import type { WageCalculation } from '../../wonback-api/src/libs/dto/wage-calculation/wage-calculation.js';
import type { WorkLog } from '../../wonback-api/src/libs/dto/work-log/work-log.js';
import { MemberStatus } from '../../wonback-api/src/libs/enums/member.enum.js';
import { NotificationGroup, NotificationType } from '../../wonback-api/src/libs/enums/notification.enum.js';
import { type NewNotification, notify } from '../../wonback-api/src/libs/notify.js';
import { OPEN_SHIFT } from '../../wonback-api/src/schemas/WorkLog.model.js';

/** Records are read and notifications are written in parts of this size. */
const CHUNK = 500;

@Injectable()
export class WonbackBatchService {
	constructor(
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		@InjectModel('Case') private readonly caseModel: Model<Case>,
		@InjectModel('WageCalculation') private readonly calculationModel: Model<WageCalculation>,
		@InjectModel('WorkLog') private readonly workLogModel: Model<WorkLog>,
		@InjectModel('Notification') private readonly notificationModel: Model<Notification>,
	) {}

	/**
	 * 90, 30 and 7 days before a limitation date. "At most 30 days left" and not "exactly 30", so a day on which
	 * the server was down does not lose a reminder.
	 */
	public async batchDeadlineReminder(now = new Date()): Promise<number> {
		const today = toKstDate(now);
		// The date saved on the case may have passed since. The next one stands in the calculation.
		const cases = this.caseModel
			.find({
				caseStatus: { $in: ACTIVE_STATUSES },
				deletedAt: null,
				caseExpireAt: { $ne: null, $lte: addDays(today, Math.max(...DEADLINE_REMINDER_DAYS)) },
			})
			.select('memberId caseCalcVersion')
			.lean<Case[]>()
			.cursor({ batchSize: CHUNK });

		return await this.sendAll(cases, async ({ _id, memberId, caseCalcVersion }) => {
			const calculation = await this.calculationModel
				.findOne({ caseId: _id, calcVersion: caseCalcVersion })
				.select('calcScenarios')
				.lean<WageCalculation>()
				.exec();
			const expireAt = calculation && getNextExpireAt(calculation.calcScenarios, today);
			const reached = DEADLINE_REMINDER_DAYS.filter((days) => expireAt && expireAt <= addDays(today, days));
			if (!expireAt || !reached.length) return null;
			return {
				recipientId: memberId,
				notificationType: NotificationType.DEADLINE,
				notificationGroup: NotificationGroup.CASE,
				notificationRefId: _id,
				notificationDate: expireAt,
				detail: Math.min(...reached),
			};
		});
	}

	/** The worker probably forgot to clock out. The end is never guessed. */
	public async batchOpenShiftReminder(now = new Date()): Promise<number> {
		const since = new Date(now.getTime() - OPEN_SHIFT_REMINDER_HOURS * 3_600_000);
		const shifts = this.workLogModel
			.find({ ...OPEN_SHIFT, workStartAt: { $lte: since } })
			.select('memberId workDate')
			.lean<WorkLog[]>()
			.cursor({ batchSize: CHUNK });

		return await this.sendAll(shifts, ({ _id, memberId, workDate }) => ({
			recipientId: memberId,
			notificationType: NotificationType.OPEN_SHIFT,
			notificationGroup: NotificationGroup.WORK_LOG,
			notificationRefId: _id,
			notificationDate: workDate,
		}));
	}

	private async sendAll<T>(
		records: AsyncIterable<T>,
		toEvent: (record: T) => NewNotification | null | Promise<NewNotification | null>,
	): Promise<number> {
		let created = 0;
		let events: NewNotification[] = [];
		for await (const record of records) {
			const event = await toEvent(record);
			if (event) events.push(event);
			if (events.length < CHUNK) continue;
			created += await this.sendToActive(events);
			events = [];
		}
		return created + (await this.sendToActive(events));
	}

	private async sendToActive(events: NewNotification[]): Promise<number> {
		const _id = { $in: events.map(({ recipientId }) => recipientId) };
		const members = await this.memberModel.find({ _id, memberStatus: MemberStatus.ACTIVE }).select('_id').lean().exec();
		const active = new Set(members.map((member) => String(member._id)));
		return await notify(
			this.notificationModel,
			events.filter(({ recipientId }) => active.has(String(recipientId))),
		);
	}
}
