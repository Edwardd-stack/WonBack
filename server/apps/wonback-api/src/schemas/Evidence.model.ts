import { Schema } from 'mongoose';
import type { Evidence } from '../libs/dto/evidence/evidence.js';
import { AiStatus, EvidenceType } from '../libs/enums/evidence.enum.js';

const EvidenceSchema = new Schema<Evidence>(
	{
		memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, immutable: true },
		workplaceId: { type: Schema.Types.ObjectId, ref: 'Workplace', required: true, immutable: true },
		caseId: { type: Schema.Types.ObjectId, ref: 'Case', default: null },
		evidenceType: { type: String, enum: EvidenceType, required: true },
		evidenceTitle: { type: String, required: true },
		evidenceFileKey: { type: String, required: true, immutable: true },
		evidenceMime: { type: String, required: true, immutable: true },
		evidenceSize: { type: Number, required: true, immutable: true },
		evidenceHash: { type: String, required: true, immutable: true },
		evidenceMaskConfirmedAt: { type: Date, required: true, immutable: true },
		evidenceDate: { type: String, default: null },
		aiStatus: { type: String, enum: AiStatus, default: AiStatus.NONE },
		aiStartedAt: { type: Date, default: null },
		aiData: { type: Schema.Types.Mixed, default: null },
		confirmedData: { type: Schema.Types.Mixed, default: null },
		confirmedAt: { type: Date, default: null },
		deletedAt: { type: Date, default: null },
	},
	{ timestamps: true, collection: 'evidences' },
);

EvidenceSchema.index({ memberId: 1, createdAt: 1 });
EvidenceSchema.index({ caseId: 1, createdAt: 1 });
// The same file is saved once per member.
EvidenceSchema.index({ memberId: 1, evidenceHash: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });

export default EvidenceSchema;
