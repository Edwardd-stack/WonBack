import { Module } from '@nestjs/common';
import { AgentModule } from '../agent/agent.module.js';
import { AiModule } from '../ai/ai.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { CaseModule } from '../case/case.module.js';
import { CommunityModule } from '../community/community.module.js';
import { StatsResolver } from './stats.resolver.js';
import { StatsService } from './stats.service.js';

/** Reads collections of other modules and writes nothing. */
@Module({
	imports: [AuthModule, AgentModule, AiModule, CaseModule, CommunityModule],
	providers: [StatsResolver, StatsService],
})
export class StatsModule {}
