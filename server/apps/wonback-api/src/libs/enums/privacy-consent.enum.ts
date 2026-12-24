import { registerEnumType } from '@nestjs/graphql';

export enum PrivacyConsentType {
	SERVICE = 'SERVICE',
	AI_OVERSEAS_TRANSFER = 'AI_OVERSEAS_TRANSFER',
}
registerEnumType(PrivacyConsentType, { name: 'PrivacyConsentType' });
