import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import AgentProfileSchema from '../../schemas/AgentProfile.model.js';
import { AuthModule } from '../auth/auth.module.js';
import { LikeModule } from '../like/like.module.js';
import { NotificationModule } from '../notification/notification.module.js';
import { AgentResolver } from './agent.resolver.js';
import { AgentService } from './agent.service.js';

@Module({
	imports: [
		AuthModule,
		LikeModule,
		NotificationModule,
		MongooseModule.forFeature([{ name: 'AgentProfile', schema: AgentProfileSchema }]),
	],
	providers: [AgentResolver, AgentService],
	exports: [MongooseModule, AgentService],
})
export class AgentModule {}
