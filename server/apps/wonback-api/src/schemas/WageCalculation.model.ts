import { Schema } from 'mongoose';
import type { WageCalculation } from '../libs/dto/wage-calculation/wage-calculation.js';
import { makeAppendOnly } from '../libs/mongo.js';

const WageCalculationSchema = new Schema<WageCalculation>(
	{
		caseId: { type: Schema.Types.ObjectId, ref: 'Case', required: true },
		calcVersion: { type: Number, required: true },
		wageRuleIds: { type: [{ type: Schema.Types.ObjectId, ref: 'WageRule' }], required: true },
		calcEngineVersion: { type: String, required: true },
		calcAsOf: { type: String, required: true },
		calcContract: { type: Schema.Types.Mixed, required: true },
		calcPeriod: { type: Schema.Types.Mixed, required: true },
		// Kept exactly as the engine returned it. Nothing else writes here.
		calcScenarios: { type: Schema.Types.Mixed, required: true },
		inputHash: { type: String, required: true },
	},
	{ timestamps: { createdAt: true, updatedAt: false }, collection: 'wageCalculations' },
);

// Two calculations at the same time cannot get the same number.
WageCalculationSchema.index({ caseId: 1, calcVersion: 1 }, { unique: true });
makeAppendOnly(WageCalculationSchema);

export default WageCalculationSchema;
