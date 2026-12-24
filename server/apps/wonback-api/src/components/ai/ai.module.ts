import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import AiUsageSchema from '../../schemas/AiUsage.model.js';
import { PrivacyConsentModule } from '../privacy-consent/privacy-consent.module.js';
import { AiService } from './ai.service.js';
import { GeminiClient } from './gemini.client.js';

@Module({
	imports: [PrivacyConsentModule, MongooseModule.forFeature([{ name: 'AiUsage', schema: AiUsageSchema }])],
	providers: [AiService, GeminiClient],
	exports: [MongooseModule, AiService],
})
export class AiModule {}
