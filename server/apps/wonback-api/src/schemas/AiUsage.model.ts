import { Schema } from 'mongoose';
import type { AiUsage } from '../libs/dto/ai/ai-usage.js';

const AiUsageSchema = new Schema<AiUsage>(
	{
		memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, immutable: true },
		aiPurpose: { type: String, enum: ['EVIDENCE', 'PETITION', 'MESSAGE'], required: true },
	},
	{ timestamps: { createdAt: true, updatedAt: false }, collection: 'aiUsages' },
);

AiUsageSchema.index({ memberId: 1, createdAt: 1 });

export default AiUsageSchema;
