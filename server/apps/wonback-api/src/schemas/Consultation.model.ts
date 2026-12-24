import { Schema } from 'mongoose';
import type { Consultation } from '../libs/dto/consultation/consultation.js';
import { ConsentScope, ConsultationStatus } from '../libs/enums/consultation.enum.js';
import { MemberType } from '../libs/enums/member.enum.js';

const ConsultationSchema = new Schema<Consultation>(
	{
		caseId: { type: Schema.Types.ObjectId, ref: 'Case', required: true, immutable: true },
		workerId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, immutable: true },
		agentId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, immutable: true },
		requestedBy: { type: String, enum: [MemberType.USER, MemberType.AGENT], required: true, immutable: true },
		consultationStatus: { type: String, enum: ConsultationStatus, default: ConsultationStatus.REQUESTED },
		consentScopes: { type: [{ type: String, enum: ConsentScope }], default: [] },
		consentGivenAt: { type: Date, default: null },
		consentRevokedAt: { type: Date, default: null },
		consultationMessage: { type: String, required: true },
		acceptedAt: { type: Date, default: null },
		endedAt: { type: Date, default: null },
	},
	{ timestamps: true, collection: 'consultations' },
);

/** One specialist at a time may see a case, whatever two requests do at the same moment. */
ConsultationSchema.index(
	{ caseId: 1 },
	{ unique: true, partialFilterExpression: { consultationStatus: ConsultationStatus.ACCEPTED } },
);
ConsultationSchema.index(
	{ caseId: 1, agentId: 1 },
	{ unique: true, partialFilterExpression: { consultationStatus: ConsultationStatus.REQUESTED } },
);
ConsultationSchema.index({ workerId: 1, createdAt: -1 });
ConsultationSchema.index({ agentId: 1, createdAt: -1 });
ConsultationSchema.index({ consultationStatus: 1, createdAt: 1 });

export default ConsultationSchema;
