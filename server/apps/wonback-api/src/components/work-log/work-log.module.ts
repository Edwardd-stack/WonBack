import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import WorkLogSchema from '../../schemas/WorkLog.model.js';
import { AuthModule } from '../auth/auth.module.js';
import { CaseModule } from '../case/case.module.js';
import { WorkplaceModule } from '../workplace/workplace.module.js';
import { WorkLogResolver } from './work-log.resolver.js';
import { WorkLogService } from './work-log.service.js';

@Module({
	imports: [
		AuthModule,
		CaseModule,
		WorkplaceModule,
		MongooseModule.forFeature([{ name: 'WorkLog', schema: WorkLogSchema }]),
	],
	providers: [WorkLogResolver, WorkLogService],
	exports: [WorkLogService],
})
export class WorkLogModule {}
