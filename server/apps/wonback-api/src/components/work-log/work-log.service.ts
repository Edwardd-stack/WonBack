import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { getMonthLogRange, isWithin, summarizeMonth, toKstDate } from '@wonback/wage-engine';
import { Model, type Types } from 'mongoose';
import { WorkLog, WorkLogs, WorkLogSummary, type WorkLogValues } from '../../libs/dto/work-log/work-log.js';
import {
	WorkLogInput,
	WorkLogSearch,
	WorkLogsInquiry,
	WorkLogSummaryInput,
	WorkLogUpdate,
} from '../../libs/dto/work-log/work-log.input.js';
import type { Workplace } from '../../libs/dto/workplace/workplace.js';
import { CLOCK_OUT_UNDO_MINUTES } from '../../libs/config.js';
import { Message } from '../../libs/enums/common.enum.js';
import { ConsentScope } from '../../libs/enums/consultation.enum.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { WorkSource, WorkStatus } from '../../libs/enums/work-log.enum.js';
import { isDuplicateKeyError } from '../../libs/mongo.js';
import { toContract, toEngineLog } from '../../libs/wage-input.js';
import { OPEN_SHIFT } from '../../schemas/WorkLog.model.js';
import { CaseAccessService, type Viewer } from '../case/case-access.service.js';
import { WorkplaceService } from '../workplace/workplace.service.js';
import { getBreakMinutes, getDayType, getShiftMinutes, isValidShift } from './shift.js';

const { WORKED } = WorkStatus;

/** The same fields as a plain object. */
type Values = Pick<WorkLogValues, keyof WorkLogValues>;

const valuesOf = (log: Values): Values => ({
	workDate: log.workDate,
	workStatus: log.workStatus,
	workStartAt: log.workStartAt,
	workEndAt: log.workEndAt,
	workBreakMinutes: log.workBreakMinutes,
	workDayType: log.workDayType,
	workMemo: log.workMemo,
});

@Injectable()
export class WorkLogService {
	constructor(
		@InjectModel('WorkLog') private readonly workLogModel: Model<WorkLog>,
		private readonly workplaceService: WorkplaceService,
		private readonly caseAccessService: CaseAccessService,
	) {}

	public async clockIn(memberId: Types.ObjectId, workplaceId: Types.ObjectId): Promise<WorkLog> {
		const workplace = await this.workplaceService.findMine(memberId, workplaceId);
		const now = new Date();
		const workDate = toKstDate(now);
		this.checkPeriod(workplace, workDate);

		const sameDay = await this.findDay(workplaceId, workDate);
		if (sameDay.some(({ workStatus }) => workStatus !== WORKED)) {
			throw new ConflictException(Message.DAY_ALREADY_RECORDED);
		}
		try {
			const workLog = await this.workLogModel.create({
				memberId,
				workplaceId,
				workDate,
				workStatus: WORKED,
				workStartAt: now,
				workBreakMinutes: workplace.breakMinutes,
				// A day has one type: a second shift keeps what the worker may have corrected on the first.
				workDayType: sameDay[0]?.workDayType ?? getDayType(workplace, workDate),
				workSource: WorkSource.CLOCK,
			});
			return workLog.toObject();
		} catch (err) {
			if (isDuplicateKeyError(err)) throw new ConflictException(Message.ALREADY_CLOCKED_IN);
			throw err;
		}
	}

	public async clockOut(memberId: Types.ObjectId, workLogId: Types.ObjectId): Promise<WorkLog> {
		const now = new Date();
		const workLog = await this.findMine(memberId, workLogId);
		if (!workLog.workStartAt) throw new NotFoundException(Message.NO_DATA_FOUND);
		if (workLog.workEndAt) throw new ConflictException(Message.ALREADY_CLOCKED_OUT);

		// A forgotten clock-out is not guessed: the record stays open until the worker enters the real time.
		const minutes = getShiftMinutes(workLog.workStartAt, now);
		if (!isValidShift(minutes)) throw new BadRequestException(Message.WRONG_SHIFT_LENGTH);

		// Only an open shift is closed, so a second press cannot move the end time.
		const closed = await this.workLogModel
			.findOneAndUpdate(
				{ ...OPEN_SHIFT, _id: workLogId, memberId, __v: workLog.__v },
				{
					$set: { workEndAt: now, workBreakMinutes: getBreakMinutes(workLog.workBreakMinutes, minutes) },
					$inc: { __v: 1 },
				},
				{ returnDocument: 'after' },
			)
			.lean<WorkLog>()
			.exec();
		if (!closed) throw new ConflictException(Message.CHANGED_MEANWHILE);
		return closed;
	}

	/** Opens the shift again after a press by mistake. */
	public async undoClockOut(memberId: Types.ObjectId, workLogId: Types.ObjectId): Promise<WorkLog> {
		const workLog = await this.findMine(memberId, workLogId);
		const since = new Date(Date.now() - CLOCK_OUT_UNDO_MINUTES * 60_000);
		const { workSource, workEndAt, workHistory, workplaceId, __v } = workLog;
		// A corrected record is changed only by another correction.
		if (workSource !== WorkSource.CLOCK || workHistory.length || !workEndAt || workEndAt < since) {
			throw new ConflictException(Message.CANNOT_UNDO_CLOCK_OUT);
		}
		const { breakMinutes } = await this.workplaceService.findMine(memberId, workplaceId);
		try {
			const opened = await this.workLogModel
				.findOneAndUpdate(
					{ _id: workLogId, memberId, __v, deletedAt: null },
					{ $set: { workEndAt: null, workBreakMinutes: breakMinutes }, $inc: { __v: 1 } },
					{ returnDocument: 'after' },
				)
				.lean<WorkLog>()
				.exec();
			if (!opened) throw new ConflictException(Message.CHANGED_MEANWHILE);
			return opened;
		} catch (err) {
			// Another shift has begun since.
			if (isDuplicateKeyError(err)) throw new ConflictException(Message.CANNOT_UNDO_CLOCK_OUT);
			throw err;
		}
	}

	public async createWorkLog(memberId: Types.ObjectId, input: WorkLogInput): Promise<WorkLog> {
		const workplace = await this.workplaceService.findMine(memberId, input.workplaceId);
		const { values, sameDay } = await this.resolve(workplace, input);
		await this.alignDayType(sameDay, values);
		try {
			const workLog = await this.workLogModel.create({
				...values,
				memberId,
				workplaceId: workplace._id,
				workSource: WorkSource.MANUAL,
			});
			return workLog.toObject();
		} catch (err) {
			if (isDuplicateKeyError(err)) throw new ConflictException(Message.OVERLAPPING_SHIFT);
			throw err;
		}
	}

	/** Also closes a forgotten shift. `workSource` never changes: a corrected clock record shows its history. */
	public async updateWorkLog(memberId: Types.ObjectId, input: WorkLogUpdate): Promise<WorkLog> {
		const workLog = await this.findMine(memberId, input._id);
		const workplace = await this.workplaceService.findMine(memberId, workLog.workplaceId);
		const { values, sameDay } = await this.resolve(workplace, input, workLog);
		await this.alignDayType(sameDay, values);
		return await this.correct(workLog, values);
	}

	/** Hidden, not erased. */
	public async removeWorkLog(memberId: Types.ObjectId, workLogId: Types.ObjectId): Promise<WorkLog> {
		const removed = await this.workLogModel
			.findOneAndUpdate(
				{ _id: workLogId, memberId, deletedAt: null },
				{ $set: { deletedAt: new Date() }, $inc: { __v: 1 } },
				{ returnDocument: 'after' },
			)
			.lean<WorkLog>()
			.exec();
		if (!removed) throw new NotFoundException(Message.NO_DATA_FOUND);
		return removed;
	}

	public async getWorkLogs(viewer: Viewer, input: WorkLogsInquiry): Promise<WorkLogs> {
		const { page, limit, direction = -1, search } = input;
		const { memberId, from, to } = await this.getLogScope(viewer, search);
		const { _id: workplaceId } = await this.workplaceService.findMine(memberId, search.workplaceId);
		const workDate = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
		const match = { workplaceId, deletedAt: null, ...((from || to) && { workDate }) };
		const [list, total] = await Promise.all([
			this.workLogModel
				.find(match)
				.sort({ workDate: direction, workStartAt: direction })
				.skip((page - 1) * limit)
				.limit(limit)
				.lean<WorkLog[]>()
				.exec(),
			this.workLogModel.countDocuments(match).exec(),
		]);
		return { list, metaCounter: [{ total }] };
	}

	public async getWorkLogSummary(memberId: Types.ObjectId, input: WorkLogSummaryInput): Promise<WorkLogSummary> {
		const workplace = await this.workplaceService.findMine(memberId, input.workplaceId);
		const { from, to } = getMonthLogRange(input.month);
		const workLogs = await this.workLogModel
			.find({ workplaceId: workplace._id, workDate: { $gte: from, $lte: to }, deletedAt: null })
			.select('-workHistory')
			.lean<WorkLog[]>()
			.exec();
		try {
			return summarizeMonth(toContract(workplace.toObject()), workLogs.map(toEngineLog), input.month);
		} catch (err) {
			// Records that contradict each other. The engine names the day, so the worker can correct it.
			if (err instanceof RangeError) throw new ConflictException(err.message);
			throw err;
		}
	}

	/** Someone else's record gives the same answer as an unknown id. */
	private async findMine(memberId: Types.ObjectId, workLogId: Types.ObjectId | string): Promise<WorkLog> {
		const workLog = await this.workLogModel
			.findOne({ _id: workLogId, memberId, deletedAt: null })
			.lean<WorkLog>()
			.exec();
		if (!workLog) throw new NotFoundException(Message.NO_DATA_FOUND);
		return workLog;
	}

	/** A consent covers the period of the case and nothing outside it. */
	private async getLogScope(viewer: Viewer, { workplaceId, caseId, from, to }: WorkLogSearch) {
		if (!caseId) {
			if (viewer.memberType === MemberType.AGENT) throw new NotFoundException(Message.NO_DATA_FOUND);
			return { memberId: viewer._id, from, to };
		}
		const found = await this.caseAccessService.findFor(viewer, caseId, ConsentScope.WORK_LOG);
		if (String(found.workplaceId) !== workplaceId) throw new NotFoundException(Message.NO_DATA_FOUND);
		const { memberId, casePeriodStart: start, casePeriodEnd: end } = found;
		return { memberId, from: from && from > start ? from : start, to: to && to < end ? to : end };
	}

	private async findDay(workplaceId: Types.ObjectId, workDate: string): Promise<WorkLog[]> {
		return await this.workLogModel.find({ workplaceId, workDate, deletedAt: null }).lean<WorkLog[]>().exec();
	}

	private checkPeriod({ startedAt, endedAt }: Workplace, workDate: string): void {
		if (!isWithin(workDate, { from: startedAt, to: endedAt })) {
			throw new BadRequestException(Message.OUT_OF_WORK_PERIOD);
		}
	}

	/** Fills in what was not sent and refuses anything the wage engine could not calculate. */
	private async resolve(workplace: Workplace, input: Partial<WorkLogInput>, log?: WorkLog) {
		const workStatus = input.workStatus ?? log!.workStatus;
		const isWorked = workStatus === WORKED;
		if (!isWorked && (input.workStartAt || input.workEndAt || input.workBreakMinutes)) {
			throw new BadRequestException(Message.NO_SHIFT_TIMES_ALLOWED);
		}

		const pick = (sent?: string, saved?: Date | null) => (isWorked ? (sent ? new Date(sent) : (saved ?? null)) : null);
		const workStartAt = pick(input.workStartAt, log?.workStartAt);
		const workEndAt = pick(input.workEndAt, log?.workEndAt);
		const wasOpen = log?.workStatus === WORKED && !log.workEndAt;
		// Only clockIn opens a shift. One that is open may stay open, for example to correct its start.
		if (isWorked && (!workStartAt || (!workEndAt && !wasOpen))) {
			throw new BadRequestException(Message.SHIFT_TIMES_REQUIRED);
		}

		const workDate = input.workDate ?? (workStartAt ? toKstDate(workStartAt) : log!.workDate);
		if (workStartAt && toKstDate(workStartAt) !== workDate) throw new BadRequestException(Message.WRONG_WORK_DATE);
		this.checkPeriod(workplace, workDate);
		const now = new Date();
		const latest = workEndAt ?? workStartAt;
		if (workDate > toKstDate(now) || (latest && latest > now)) {
			throw new BadRequestException(Message.FUTURE_WORK_TIME);
		}

		const minutes = workStartAt && workEndAt ? getShiftMinutes(workStartAt, workEndAt) : null;
		if (minutes !== null && !isValidShift(minutes)) throw new BadRequestException(Message.WRONG_SHIFT_LENGTH);
		const savedBreak = log?.workStatus === WORKED ? log.workBreakMinutes : workplace.breakMinutes;
		const usualBreak = minutes === null || log?.workEndAt ? savedBreak : getBreakMinutes(savedBreak, minutes);
		const workBreakMinutes = isWorked ? (input.workBreakMinutes ?? usualBreak) : 0;
		if (minutes !== null && workBreakMinutes >= minutes) throw new BadRequestException(Message.WRONG_BREAK);

		// A day has either shifts or one record without work.
		const sameDay = (await this.findDay(workplace._id, workDate)).filter(({ _id }) => !_id.equals(log?._id));
		if (sameDay.some((other) => !isWorked || other.workStatus !== WORKED)) {
			throw new ConflictException(Message.DAY_ALREADY_RECORDED);
		}
		if (workStartAt && (await this.overlaps(workplace._id, workStartAt, workEndAt, log?._id))) {
			throw new ConflictException(Message.OVERLAPPING_SHIFT);
		}

		const savedDayType = log?.workDate === workDate ? log.workDayType : sameDay[0]?.workDayType;
		const values: Values = {
			workDate,
			workStatus,
			workStartAt,
			workEndAt,
			workBreakMinutes,
			workDayType: input.workDayType ?? savedDayType ?? getDayType(workplace, workDate),
			workMemo: input.workMemo === undefined ? (log?.workMemo ?? null) : input.workMemo,
		};
		return { values, sameDay };
	}

	/** An open shift lasts until now or later, so it overlaps with everything after its start. */
	private async overlaps(
		workplaceId: Types.ObjectId,
		startAt: Date,
		endAt: Date | null,
		exceptId?: Types.ObjectId,
	): Promise<boolean> {
		const found = await this.workLogModel.exists({
			workplaceId,
			deletedAt: null,
			workStatus: WORKED,
			...(exceptId && { _id: { $ne: exceptId } }),
			...(endAt && { workStartAt: { $lt: endAt } }),
			$or: [{ workEndAt: null }, { workEndAt: { $gt: startAt } }],
		});
		return found !== null;
	}

	/** The type belongs to the day, so the other shifts of the day follow. Runs first: a retry finishes the work. */
	private async alignDayType(sameDay: WorkLog[], { workDayType }: Values): Promise<void> {
		for (const other of sameDay) await this.correct(other, { ...valuesOf(other), workDayType });
	}

	/** Saves new values and adds the old ones to the history, in one write. */
	private async correct(log: WorkLog, values: Values): Promise<WorkLog> {
		const before = valuesOf(log);
		if (JSON.stringify(before) === JSON.stringify(valuesOf(values))) return log;
		try {
			const saved = await this.workLogModel
				.findOneAndUpdate(
					{ _id: log._id, deletedAt: null, __v: log.__v },
					{ $set: values, $push: { workHistory: { ...before, changedAt: new Date() } }, $inc: { __v: 1 } },
					{ returnDocument: 'after' },
				)
				.lean<WorkLog>()
				.exec();
			if (!saved) throw new ConflictException(Message.CHANGED_MEANWHILE);
			return saved;
		} catch (err) {
			if (isDuplicateKeyError(err)) throw new ConflictException(Message.OVERLAPPING_SHIFT);
			throw err;
		}
	}
}
