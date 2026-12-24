import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import PrivacyConsentSchema from '../../schemas/PrivacyConsent.model.js';
import { AuthModule } from '../auth/auth.module.js';
import { PrivacyConsentResolver } from './privacy-consent.resolver.js';
import { PrivacyConsentService } from './privacy-consent.service.js';

@Module({
	imports: [AuthModule, MongooseModule.forFeature([{ name: 'PrivacyConsent', schema: PrivacyConsentSchema }])],
	providers: [PrivacyConsentResolver, PrivacyConsentService],
	exports: [PrivacyConsentService],
})
export class PrivacyConsentModule {}
