import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { addDays, toKstDate } from '@wonback/wage-engine';
import { Model, type Types } from 'mongoose';
import { ACTIVE_STATUSES } from '../../wonback-api/src/components/case/case-status.js';
import { getNextExpireAt } from '../../wonback-api/src/components/wage-calculation/calculation.js';
import {
	CONSULTATION_EXPIRE_DAYS,
	DEADLINE_REMINDER_DAYS,
	OPEN_SHIFT_REMINDER_HOURS,
} from '../../wonback-api/src/libs/config.js';
import type { AgentProfile } from '../../wonback-api/src/libs/dto/agent/agent-profile.js';
import type { Case } from '../../wonback-api/src/libs/dto/case/case.js';
import type { Consultation } from '../../wonback-api/src/libs/dto/consultation/consultation.js';
import type { Member } from '../../wonback-api/src/libs/dto/member/member.js';
import type { Notification } from '../../wonback-api/src/libs/dto/notification/notification.js';
import type { WageCalculation } from '../../wonback-api/src/libs/dto/wage-calculation/wage-calculation.js';
import type { WorkLog } from '../../wonback-api/src/libs/dto/work-log/work-log.js';
import { ConsultationStatus } from '../../wonback-api/src/libs/enums/consultation.enum.js';
import { MemberStatus, MemberType } from '../../wonback-api/src/libs/enums/member.enum.js';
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
		@InjectModel('Consultation') private readonly consultationModel: Model<Consultation>,
		@InjectModel('AgentProfile') private readonly agentModel: Model<AgentProfile>,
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

	/** Nobody answered. The one who asked is told and can look for someone else. */
	public async batchExpireConsultations(now = new Date()): Promise<number> {
		const { REQUESTED, CANCELED } = ConsultationStatus;
		const before = new Date(now.getTime() - CONSULTATION_EXPIRE_DAYS * 86_400_000);
		const old = this.consultationModel
			.find({ consultationStatus: REQUESTED, createdAt: { $lt: before } })
			.lean<Consultation[]>()
			.cursor({ batchSize: CHUNK });
		let expired = 0;
		await this.sendAll(old, async ({ _id, requestedBy, workerId, agentId }) => {
			// It may have been answered since it was read.
			const { modifiedCount } = await this.consultationModel
				.updateOne({ _id, consultationStatus: REQUESTED }, { $set: { consultationStatus: CANCELED, endedAt: now } })
				.exec();
			if (!modifiedCount) return null;
			expired++;
			return {
				recipientId: requestedBy === MemberType.AGENT ? agentId : workerId,
				notificationType: NotificationType.CONSULTATION,
				notificationGroup: NotificationGroup.CONSULTATION,
				notificationRefId: _id,
				detail: 'EXPIRED',
			};
		});
		return expired;
	}

	/** The order of the search: consultations that were finished count more than likes. */
	public async batchTopAgents(): Promise<number> {
		const finished = await this.consultationModel
			.aggregate<{ _id: Types.ObjectId; count: number }>([
				{ $match: { consultationStatus: ConsultationStatus.FINISHED } },
				{ $group: { _id: '$agentId', count: { $sum: 1 } } },
			])
			.exec();
		const counts = new Map(finished.map(({ _id, count }) => [String(_id), count]));
		const agents = await this.agentModel.find().select('memberId agentLikes agentRank').lean<AgentProfile[]>().exec();
		const changes = agents
			.map(({ _id, memberId, agentLikes, agentRank }) => ({
				_id,
				agentRank,
				next: 3 * (counts.get(String(memberId)) ?? 0) + agentLikes,
			}))
			.filter(({ agentRank, next }) => agentRank !== next)
			.map(({ _id, next }) => ({ updateOne: { filter: { _id }, update: { $set: { agentRank: next } } } }));
		// Not a change of the profile, so `updatedAt`, the waiting order of the admin page, stays.
		if (changes.length) await this.agentModel.bulkWrite(changes, { timestamps: false });
		return changes.length;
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
