import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { type DateString, toKstDate } from '@wonback/wage-engine';
import mongoose, { type HydratedDocument, Model, type Types } from 'mongoose';
import type { Case } from '../../libs/dto/case/case.js';
import { OrdinaryInquiry } from '../../libs/dto/common/pagination.js';
import { WorkLog } from '../../libs/dto/work-log/work-log.js';
import { Workplace, Workplaces } from '../../libs/dto/workplace/workplace.js';
import { WorkplaceInput, WorkplaceUpdate } from '../../libs/dto/workplace/workplace.input.js';
import { Message } from '../../libs/enums/common.enum.js';
import { OPEN_SHIFT } from '../../schemas/WorkLog.model.js';
import type { WorkplaceSize } from '../../libs/enums/workplace.enum.js';
import { ACTIVE_STATUSES } from '../case/case-status.js';
import { changeSize, moveStart } from './size-history.js';

@Injectable()
export class WorkplaceService {
	constructor(
		@InjectModel('Workplace') private readonly workplaceModel: Model<Workplace>,
		@InjectModel('WorkLog') private readonly workLogModel: Model<WorkLog>,
		@InjectModel('Case') private readonly caseModel: Model<Case>,
	) {}

	public async createWorkplace(memberId: Types.ObjectId, input: WorkplaceInput): Promise<Workplace> {
		this.checkPeriod(input.startedAt, input.endedAt);
		const workplace = await this.workplaceModel.create(Object.assign({}, input, { memberId }));
		return workplace.toObject();
	}

	public async updateWorkplace(memberId: Types.ObjectId, input: WorkplaceUpdate): Promise<Workplace> {
		const { _id, workplaceSize, workplaceSizeChangedAt, ...fields } = input;
		const workplace = await this.findMine(memberId, _id);

		// A field that was not sent is undefined here, and set() would erase it.
		workplace.set(Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined)));
		this.checkPeriod(workplace.startedAt, workplace.endedAt);
		if (workplace.isModified('startedAt')) {
			workplace.workplaceSizeHistory = moveStart(this.historyOf(workplace), workplace.startedAt);
		}
		this.applySize(workplace, workplaceSize, workplaceSizeChangedAt);

		return await this.save(workplace);
	}

	/** Hidden, not erased: work logs and calculations refer to it. */
	public async removeWorkplace(memberId: Types.ObjectId, workplaceId: Types.ObjectId): Promise<Workplace> {
		const workplace = await this.findMine(memberId, workplaceId);
		// A hidden workplace would leave a shift that nobody can find and close.
		if (await this.workLogModel.exists({ ...OPEN_SHIFT, memberId, workplaceId })) {
			throw new ConflictException(Message.SHIFT_IS_OPEN);
		}
		if (await this.caseModel.exists({ workplaceId, caseStatus: { $in: ACTIVE_STATUSES } })) {
			throw new ConflictException(Message.WORKPLACE_HAS_CASE);
		}
		workplace.deletedAt = new Date();
		return await this.save(workplace);
	}

	public async getMyWorkplaces(memberId: Types.ObjectId, input: OrdinaryInquiry): Promise<Workplaces> {
		const { page, limit, direction = -1 } = input;
		const match = { memberId, deletedAt: null };
		const [list, total] = await Promise.all([
			this.workplaceModel
				.find(match)
				.sort({ createdAt: direction, _id: direction })
				.skip((page - 1) * limit)
				.limit(limit)
				.lean<Workplace[]>()
				.exec(),
			this.workplaceModel.countDocuments(match).exec(),
		]);
		return { list, metaCounter: [{ total }] };
	}

	/** The only way to load one workplace. Someone else's gives the same answer as an unknown id. */
	public async findMine(
		memberId: Types.ObjectId,
		workplaceId: Types.ObjectId | string,
	): Promise<HydratedDocument<Workplace>> {
		const workplace = await this.workplaceModel.findOne({ _id: workplaceId, memberId, deletedAt: null }).exec();
		if (!workplace) throw new NotFoundException(Message.NO_DATA_FOUND);
		return workplace;
	}

	private applySize(workplace: HydratedDocument<Workplace>, size?: WorkplaceSize, changedAt?: DateString): void {
		if (!changedAt) {
			// A form may send the unchanged size back. A new size without a date would rewrite the past.
			if (size && size !== workplace.workplaceSize) throw new BadRequestException(Message.SIZE_CHANGE_DATE_REQUIRED);
			return;
		}
		if (!size) throw new BadRequestException(Message.SIZE_CHANGE_DATE_REQUIRED);

		const { startedAt, endedAt } = workplace;
		const isFuture = changedAt > toKstDate(new Date()) || (endedAt !== null && changedAt > endedAt);
		if (changedAt < startedAt || (isFuture && changedAt !== startedAt)) {
			throw new BadRequestException(Message.WRONG_SIZE_CHANGE_DATE);
		}

		const state = { startedAt, size: workplace.workplaceSize, history: this.historyOf(workplace) };
		workplace.workplaceSizeHistory = changeSize(state, size, changedAt);
		workplace.workplaceSize = size;
	}

	/** Plain objects, without the Mongoose wrapper. */
	private historyOf(workplace: HydratedDocument<Workplace>) {
		return workplace.workplaceSizeHistory.map(({ from, to, size }) => ({ from, to, size }));
	}

	private checkPeriod(startedAt: DateString, endedAt?: DateString | null): void {
		if (endedAt && endedAt < startedAt) throw new BadRequestException(Message.WRONG_WORK_PERIOD);
	}

	private async save(workplace: HydratedDocument<Workplace>): Promise<Workplace> {
		try {
			return (await workplace.save()).toObject();
		} catch (err) {
			if (err instanceof mongoose.Error.VersionError) throw new ConflictException(Message.CHANGED_MEANWHILE);
			throw err;
		}
	}
}
