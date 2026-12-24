import { Schema } from 'mongoose';
import type { Workplace } from '../libs/dto/workplace/workplace.js';
import { Region } from '../libs/enums/common.enum.js';
import { ExemptType, Industry, WageType, Weekday, WorkplaceSize } from '../libs/enums/workplace.enum.js';

const WageAllowanceSchema = new Schema(
	{
		name: { type: String, required: true },
		amount: { type: Number, required: true },
		isOrdinary: { type: Boolean, required: true },
	},
	{ _id: false },
);

const WorkplaceSizePeriodSchema = new Schema(
	{
		from: { type: String, required: true },
		to: { type: String, required: true },
		size: { type: String, enum: WorkplaceSize, required: true },
	},
	{ _id: false },
);

const WorkplaceSchema = new Schema<Workplace>(
	{
		memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, immutable: true },
		workplaceName: { type: String, required: true },
		workplaceAddress: { type: String, default: null },
		workplaceRegion: { type: String, enum: Region, required: true },
		workplaceIndustry: { type: String, enum: Industry, required: true },
		workplaceSize: { type: String, enum: WorkplaceSize, required: true },
		workplaceSizeHistory: { type: [WorkplaceSizePeriodSchema], default: [] },
		workplaceExemptType: { type: String, enum: ExemptType, required: true },
		employerName: { type: String, default: null },
		employerPhone: { type: String, default: null },
		wageType: { type: String, enum: WageType, required: true },
		wageAmount: { type: Number, required: true },
		wageAllowances: { type: [WageAllowanceSchema], default: [] },
		wageIncludesWeeklyHoliday: { type: Boolean, default: null },
		weeklyHours: { type: Number, required: true },
		workDays: { type: [{ type: String, enum: Weekday }], required: true },
		weeklyHolidayDay: { type: String, enum: [...Object.values(Weekday), null], default: null },
		payDay: { type: Number, required: true },
		payMonthOffset: { type: Number, default: null },
		breakMinutes: { type: Number, required: true },
		hasContract: { type: Boolean, required: true },
		contractMonths: { type: Number, default: null },
		probationMonths: { type: Number, default: null },
		overtimeClause: { type: Boolean, default: null },
		isSimpleLabor: { type: Boolean, default: null },
		hasDepartureInsurance: { type: Boolean, default: null },
		// Korean calendar days as text, so a time zone can never move them.
		startedAt: { type: String, required: true },
		endedAt: { type: String, default: null },
		deletedAt: { type: Date, default: null },
	},
	// Two updates at the same time cannot overwrite each other: the second save() fails.
	{ timestamps: true, collection: 'workplaces', optimisticConcurrency: true },
);

WorkplaceSchema.index({ memberId: 1, createdAt: 1 });

export default WorkplaceSchema;
