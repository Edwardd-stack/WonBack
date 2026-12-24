import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import MessageSchema from '../../schemas/Message.model.js';
import { AgentModule } from '../agent/agent.module.js';
import { AiModule } from '../ai/ai.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { CaseModule } from '../case/case.module.js';
import { NotificationModule } from '../notification/notification.module.js';
import { PrivacyConsentModule } from '../privacy-consent/privacy-consent.module.js';
import { ConsultationResolver } from './consultation.resolver.js';
import { ConsultationService } from './consultation.service.js';
import { MessageService } from './message.service.js';

@Module({
	imports: [
		AuthModule,
		AiModule,
		AgentModule,
		CaseModule,
		NotificationModule,
		PrivacyConsentModule,
		MongooseModule.forFeature([{ name: 'Message', schema: MessageSchema }]),
	],
	providers: [ConsultationResolver, ConsultationService, MessageService],
})
export class ConsultationModule {}
