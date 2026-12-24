import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import CaseSchema from '../../schemas/Case.model.js';
import CaseEventSchema from '../../schemas/CaseEvent.model.js';
import ConsultationSchema from '../../schemas/Consultation.model.js';
import EvidenceSchema from '../../schemas/Evidence.model.js';
import { AgentModule } from '../agent/agent.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { LikeModule } from '../like/like.module.js';
import { NotificationModule } from '../notification/notification.module.js';
import { WorkplaceModule } from '../workplace/workplace.module.js';
import { CaseAccessService } from './case-access.service.js';
import { CaseEventService } from './case-event.service.js';
import { CaseResolver } from './case.resolver.js';
import { CaseService } from './case.service.js';

@Module({
	imports: [
		AuthModule,
		AgentModule,
		LikeModule,
		NotificationModule,
		WorkplaceModule,
		MongooseModule.forFeature([
			{ name: 'Case', schema: CaseSchema },
			{ name: 'CaseEvent', schema: CaseEventSchema },
			{ name: 'Consultation', schema: ConsultationSchema },
			{ name: 'Evidence', schema: EvidenceSchema },
		]),
	],
	providers: [CaseResolver, CaseService, CaseEventService, CaseAccessService],
	exports: [MongooseModule, CaseService, CaseEventService, CaseAccessService],
})
export class CaseModule {}
