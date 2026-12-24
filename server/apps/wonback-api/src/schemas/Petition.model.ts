import { Schema } from 'mongoose';
import type { Petition } from '../libs/dto/petition/petition.js';
import { Language } from '../libs/enums/common.enum.js';
import { PetitionStatus } from '../libs/enums/petition.enum.js';

const PetitionSchema = new Schema<Petition>(
	{
		memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, immutable: true },
		caseId: { type: Schema.Types.ObjectId, ref: 'Case', required: true, immutable: true },
		petitionStatus: { type: String, enum: PetitionStatus, default: PetitionStatus.DRAFT },
		petitionLanguage: { type: String, enum: Language, required: true },
		// May be empty in a draft, so `required` would refuse it.
		petitionStory: { type: String, default: '' },
		petitionContentKo: { type: String, default: null },
		petitionBackTranslation: { type: String, default: null },
		calcVersion: { type: Number, default: null },
		petitionWriter: { type: String, default: null },
		petitionWorkplace: { type: String, default: null },
		confirmedAt: { type: Date, default: null },
	},
	{ timestamps: true, collection: 'petitions' },
);

PetitionSchema.index({ caseId: 1, createdAt: 1 });
// One draft at a time. Confirmed documents stay next to it.
PetitionSchema.index(
	{ caseId: 1 },
	{ name: 'oneDraftPerCase', unique: true, partialFilterExpression: { petitionStatus: PetitionStatus.DRAFT } },
);

export default PetitionSchema;
