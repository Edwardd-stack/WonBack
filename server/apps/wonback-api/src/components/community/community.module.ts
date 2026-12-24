import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import BoardArticleSchema from '../../schemas/BoardArticle.model.js';
import CommentSchema from '../../schemas/Comment.model.js';
import { AgentModule } from '../agent/agent.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { LikeModule } from '../like/like.module.js';
import { NotificationModule } from '../notification/notification.module.js';
import { BoardArticleResolver } from './board-article.resolver.js';
import { BoardArticleService } from './board-article.service.js';
import { CommentResolver } from './comment.resolver.js';
import { CommentService } from './comment.service.js';
import { WriterService } from './writer.service.js';

@Module({
	imports: [
		AuthModule,
		AgentModule,
		LikeModule,
		NotificationModule,
		MongooseModule.forFeature([
			{ name: 'BoardArticle', schema: BoardArticleSchema },
			{ name: 'Comment', schema: CommentSchema },
		]),
	],
	providers: [BoardArticleResolver, CommentResolver, BoardArticleService, CommentService, WriterService],
	exports: [MongooseModule],
})
export class CommunityModule {}
