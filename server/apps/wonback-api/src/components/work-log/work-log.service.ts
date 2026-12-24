import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isWithin, toKstDate } from '@wonback/wage-engine';
import { Model, type Types } from 'mongoose';
import { WorkLog } from '../../libs/dto/work-log/work-log.js';
import { Message } from '../../libs/enums/common.enum.js';
import { WorkSource, WorkStatus } from '../../libs/enums/work-log.enum.js';
import { isDuplicateKeyError } from '../../libs/mongo.js';
import { OPEN_SHIFT } from '../../schemas/WorkLog.model.js';
import { WorkplaceService } from '../workplace/workplace.service.js';
import { getBreakMinutes, getDayType, getShiftMinutes, isValidShift } from './shift.js';

@Injectable()
export class WorkLogService {
	constructor(
		@InjectModel('WorkLog') private readonly workLogModel: Model<WorkLog>,
		private readonly workplaceService: WorkplaceService,
	) {}

	public async clockIn(memberId: Types.ObjectId, workplaceId: Types.ObjectId): Promise<WorkLog> {
		const workplace = await this.workplaceService.findMine(memberId, workplaceId);
		const now = new Date();
		const workDate = toKstDate(now);
		if (!isWithin(workDate, { from: workplace.startedAt, to: workplace.endedAt })) {
			throw new BadRequestException(Message.OUT_OF_WORK_PERIOD);
		}

		// A day has one type: a second shift keeps what the worker may have corrected on the first.
		const sameDay = await this.workLogModel.findOne({ workplaceId, workDate, deletedAt: null }).lean<WorkLog>().exec();
		try {
			const workLog = await this.workLogModel.create({
				memberId,
				workplaceId,
				workDate,
				workStatus: WorkStatus.WORKED,
				workStartAt: now,
				workBreakMinutes: workplace.breakMinutes,
				workDayType: sameDay?.workDayType ?? getDayType(workplace, workDate),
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
		const workLog = await this.workLogModel
			.findOne({ _id: workLogId, memberId, workStatus: WorkStatus.WORKED, deletedAt: null })
			.lean<WorkLog>()
			.exec();
		if (!workLog?.workStartAt) throw new NotFoundException(Message.NO_DATA_FOUND);
		if (workLog.workEndAt) throw new ConflictException(Message.ALREADY_CLOCKED_OUT);

		// A forgotten clock-out is not guessed: the record stays open until the worker enters the real time.
		const minutes = getShiftMinutes(workLog.workStartAt, now);
		if (!isValidShift(minutes)) throw new BadRequestException(Message.WRONG_SHIFT_LENGTH);

		// Only an open shift is closed, so a second press cannot move the end time.
		const closed = await this.workLogModel
			.findOneAndUpdate(
				{ ...OPEN_SHIFT, _id: workLogId, memberId },
				{ workEndAt: now, workBreakMinutes: getBreakMinutes(workLog.workBreakMinutes, minutes) },
				{ returnDocument: 'after' },
			)
			.lean<WorkLog>()
			.exec();
		if (!closed) throw new ConflictException(Message.ALREADY_CLOCKED_OUT);
		return closed;
	}
}
