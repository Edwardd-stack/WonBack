import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import PetitionSchema from '../../schemas/Petition.model.js';
import { AgentModule } from '../agent/agent.module.js';
import { AiModule } from '../ai/ai.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { CaseModule } from '../case/case.module.js';
import { MemberModule } from '../member/member.module.js';
import { WageCalculationModule } from '../wage-calculation/wage-calculation.module.js';
import { WorkplaceModule } from '../workplace/workplace.module.js';
import { PetitionController } from './petition.controller.js';
import { PetitionResolver } from './petition.resolver.js';
import { PetitionService } from './petition.service.js';

@Module({
	imports: [
		AuthModule,
		AiModule,
		AgentModule,
		MemberModule,
		WorkplaceModule,
		CaseModule,
		WageCalculationModule,
		MongooseModule.forFeature([{ name: 'Petition', schema: PetitionSchema }]),
	],
	controllers: [PetitionController],
	providers: [PetitionResolver, PetitionService],
	exports: [PetitionService],
})
export class PetitionModule {}
