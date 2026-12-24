import { Field, InputType } from '@nestjs/graphql';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { Language } from '../../enums/common.enum.js';
import { PrivacyConsentType } from '../../enums/privacy-consent.enum.js';

@InputType()
export class PrivacyConsentInput {
	@IsEnum(PrivacyConsentType)
	@Field(() => PrivacyConsentType)
	consentType: PrivacyConsentType;

	@IsNotEmpty()
	@Field(() => String, { description: 'Version of the text that was shown' })
	consentVersion: string;

	@IsEnum(Language)
	@Field(() => Language)
	consentLanguage: Language;
}
