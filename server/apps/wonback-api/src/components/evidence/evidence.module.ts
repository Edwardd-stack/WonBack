import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import EvidenceSchema from '../../schemas/Evidence.model.js';
import { AiModule } from '../ai/ai.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { CaseModule } from '../case/case.module.js';
import { WorkplaceModule } from '../workplace/workplace.module.js';
import { EvidenceController } from './evidence.controller.js';
import { EvidenceResolver } from './evidence.resolver.js';
import { EvidenceService } from './evidence.service.js';

@Module({
	imports: [
		AuthModule,
		AiModule,
		WorkplaceModule,
		CaseModule,
		MongooseModule.forFeature([{ name: 'Evidence', schema: EvidenceSchema }]),
	],
	controllers: [EvidenceController],
	providers: [EvidenceResolver, EvidenceService],
})
export class EvidenceModule {}
