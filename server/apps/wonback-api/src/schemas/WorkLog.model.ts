import { Schema } from 'mongoose';
import type { WorkLog } from '../libs/dto/work-log/work-log.js';
import { WorkDayType, WorkSource, WorkStatus } from '../libs/enums/work-log.enum.js';

/** A shift without an end. Used by the unique index and by every query for open shifts. */
export const OPEN_SHIFT = { workStatus: WorkStatus.WORKED, workEndAt: null, deletedAt: null };

const values = {
	workDate: { type: String, required: true },
	workStatus: { type: String, enum: WorkStatus, required: true },
	workStartAt: { type: Date, default: null },
	workEndAt: { type: Date, default: null },
	workBreakMinutes: { type: Number, required: true },
	workDayType: { type: String, enum: WorkDayType, required: true },
	workMemo: { type: String, default: null },
};

const WorkLogChangeSchema = new Schema({ ...values, changedAt: { type: Date, required: true } }, { _id: false });

const WorkLogSchema = new Schema<WorkLog>(
	{
		memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, immutable: true },
		workplaceId: { type: Schema.Types.ObjectId, ref: 'Workplace', required: true, immutable: true },
		...values,
		workSource: { type: String, enum: WorkSource, required: true, immutable: true },
		workHistory: { type: [WorkLogChangeSchema], default: [] },
		deletedAt: { type: Date, default: null },
	},
	{ timestamps: true, collection: 'workLogs' },
);

// One open shift per member, across all workplaces. The database decides, so parallel requests cannot open two.
WorkLogSchema.index({ memberId: 1 }, { unique: true, partialFilterExpression: OPEN_SHIFT });
WorkLogSchema.index(
	{ workplaceId: 1, workDate: 1, workStartAt: 1 },
	{ unique: true, partialFilterExpression: { deletedAt: null } },
);

export default WorkLogSchema;
