import { Schema } from 'mongoose';
import type { CaseEvent } from '../libs/dto/case/case-event.js';
import { CaseEventType, CaseStatus } from '../libs/enums/case.enum.js';
import { makeAppendOnly } from '../libs/mongo.js';

const caseStatus = { type: String, enum: [...Object.values(CaseStatus), null], default: null };

const CaseEventSchema = new Schema<CaseEvent>(
	{
		caseId: { type: Schema.Types.ObjectId, ref: 'Case', required: true },
		actorId: { type: Schema.Types.ObjectId, ref: 'Member', default: null },
		eventType: { type: String, enum: CaseEventType, required: true },
		fromStatus: caseStatus,
		toStatus: caseStatus,
		eventRefId: { type: Schema.Types.ObjectId, default: null },
	},
	{ timestamps: { createdAt: true, updatedAt: false }, collection: 'caseEvents' },
);

CaseEventSchema.index({ caseId: 1, createdAt: 1 });
makeAppendOnly(CaseEventSchema);

export default CaseEventSchema;
