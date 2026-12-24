import { Schema } from 'mongoose';
import type { Case } from '../libs/dto/case/case.js';
import { CaseStatus, CaseType } from '../libs/enums/case.enum.js';
import { Language, Region } from '../libs/enums/common.enum.js';
import { Industry } from '../libs/enums/workplace.enum.js';

const CasePaymentSchema = new Schema(
	{ month: { type: String, required: true }, amount: { type: Number, required: true } },
	{ _id: false },
);

const CaseSchema = new Schema<Case>(
	{
		memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, immutable: true },
		workplaceId: { type: Schema.Types.ObjectId, ref: 'Workplace', required: true, immutable: true },
		caseStatus: { type: String, enum: CaseStatus, default: CaseStatus.DRAFT },
		caseTypes: { type: [{ type: String, enum: CaseType }], required: true },
		caseRegion: { type: String, enum: Region, required: true },
		caseIndustry: { type: String, enum: Industry, required: true },
		caseLanguage: { type: String, enum: Language, required: true },
		casePeriodStart: { type: String, required: true },
		casePeriodEnd: { type: String, required: true },
		caseReportedAmount: { type: Number, required: true },
		casePayments: { type: [CasePaymentSchema], default: [] },
		caseSeverancePaid: { type: Number, default: null },
		caseCalcVersion: { type: Number, default: 0 },
		caseCalcAmount: { type: Number, default: null },
		caseExpireAt: { type: String, default: null },
		caseExpiredAmount: { type: Number, default: null },
		caseSettledAmount: { type: Number, default: null },
		caseDesc: { type: String, default: null },
		filedAt: { type: String, default: null },
		resolvedAt: { type: Date, default: null },
		deletedAt: { type: Date, default: null },
	},
	{ timestamps: true, collection: 'cases' },
);

CaseSchema.index({ caseStatus: 1, caseRegion: 1, caseIndustry: 1, createdAt: 1 });
CaseSchema.index({ memberId: 1, createdAt: 1 });
CaseSchema.index({ caseExpireAt: 1 });
CaseSchema.index({ workplaceId: 1, caseStatus: 1 });

export default CaseSchema;
