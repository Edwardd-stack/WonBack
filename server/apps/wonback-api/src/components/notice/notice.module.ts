import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import NoticeSchema from '../../schemas/Notice.model.js';
import { AuthModule } from '../auth/auth.module.js';
import { NoticeResolver } from './notice.resolver.js';
import { NoticeService } from './notice.service.js';

@Module({
	imports: [AuthModule, MongooseModule.forFeature([{ name: 'Notice', schema: NoticeSchema }])],
	providers: [NoticeResolver, NoticeService],
})
export class NoticeModule {}
