import { Schema } from 'mongoose';
import type { PrivacyConsent } from '../libs/dto/privacy-consent/privacy-consent.js';
import { Language } from '../libs/enums/common.enum.js';
import { PrivacyConsentType } from '../libs/enums/privacy-consent.enum.js';

/** A history: records are added, never changed or removed. Only `consentWithdrawnAt` is filled in later. */
const PrivacyConsentSchema = new Schema<PrivacyConsent>(
	{
		memberId: { type: Schema.Types.ObjectId, ref: 'Member', required: true, immutable: true },
		consentType: { type: String, enum: PrivacyConsentType, required: true, immutable: true },
		consentVersion: { type: String, required: true, immutable: true },
		consentLanguage: { type: String, enum: Language, required: true, immutable: true },
		consentAgreedAt: { type: Date, required: true, immutable: true },
		consentWithdrawnAt: { type: Date, default: null },
	},
	{ timestamps: true, collection: 'privacyConsents' },
);

PrivacyConsentSchema.index({ memberId: 1, consentType: 1, consentAgreedAt: 1 });
// One valid consent per text version, even when the button is pressed twice.
PrivacyConsentSchema.index(
	{ memberId: 1, consentType: 1, consentVersion: 1 },
	{ unique: true, partialFilterExpression: { consentWithdrawnAt: null } },
);

export default PrivacyConsentSchema;
