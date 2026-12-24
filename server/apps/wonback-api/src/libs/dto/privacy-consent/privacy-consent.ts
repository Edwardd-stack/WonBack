import { Field, ObjectType } from '@nestjs/graphql';
import type { Types } from 'mongoose';
import { Language } from '../../enums/common.enum.js';
import { PrivacyConsentType } from '../../enums/privacy-consent.enum.js';

@ObjectType()
export class PrivacyConsent {
	@Field(() => String)
	_id: Types.ObjectId;

	memberId: Types.ObjectId;

	@Field(() => PrivacyConsentType)
	consentType: PrivacyConsentType;

	@Field(() => String)
	consentVersion: string;

	@Field(() => Language, { description: 'Language in which the member read the text' })
	consentLanguage: Language;

	@Field(() => Date)
	consentAgreedAt: Date;

	@Field(() => Date, { nullable: true })
	consentWithdrawnAt?: Date | null;
}
