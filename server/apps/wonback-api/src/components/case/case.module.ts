import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import CaseSchema from '../../schemas/Case.model.js';
import CaseEventSchema from '../../schemas/CaseEvent.model.js';
import EvidenceSchema from '../../schemas/Evidence.model.js';
import { AuthModule } from '../auth/auth.module.js';
import { WorkplaceModule } from '../workplace/workplace.module.js';
import { CaseEventService } from './case-event.service.js';
import { CaseResolver } from './case.resolver.js';
import { CaseService } from './case.service.js';

@Module({
	imports: [
		AuthModule,
		WorkplaceModule,
		MongooseModule.forFeature([
			{ name: 'Case', schema: CaseSchema },
			{ name: 'CaseEvent', schema: CaseEventSchema },
			{ name: 'Evidence', schema: EvidenceSchema },
		]),
	],
	providers: [CaseResolver, CaseService, CaseEventService],
	exports: [CaseService, CaseEventService],
})
export class CaseModule {}
