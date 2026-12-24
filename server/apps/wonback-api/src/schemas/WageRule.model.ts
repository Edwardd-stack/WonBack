import { Schema } from 'mongoose';
import type { WageRule } from '../libs/dto/wage-rule/wage-rule.js';

/** `effectiveTo` is not stored: it follows from the next rule, so rules cannot overlap or leave a gap. */
const WageRuleSchema = new Schema<Omit<WageRule, 'effectiveTo'>>(
	{
		effectiveFrom: { type: String, required: true, unique: true },
		minHourlyWage: { type: Number, required: true },
		overtimeRate: { type: Number, required: true },
		nightRate: { type: Number, required: true },
		holidayRate: { type: Number, required: true },
		holidayOver8Rate: { type: Number, required: true },
		lateInterestRate: { type: Number, required: true },
		probationMinRate: { type: Number, required: true },
		limitationYears: { type: Number, required: true },
		ruleSourceUrls: { type: [String], required: true },
		ruleCheckedAt: { type: String, required: true },
		memberId: { type: Schema.Types.ObjectId, ref: 'Member', default: null },
		ruleUsedAt: { type: Date, default: null },
	},
	{ timestamps: true, collection: 'wageRules' },
);

export default WageRuleSchema;
