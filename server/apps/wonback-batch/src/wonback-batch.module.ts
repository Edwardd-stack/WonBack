import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { DatabaseModule } from '../../wonback-api/src/database/database.module.js';
import { validateEnv } from '../../wonback-api/src/libs/env.js';
import AgentProfileSchema from '../../wonback-api/src/schemas/AgentProfile.model.js';
import CaseSchema from '../../wonback-api/src/schemas/Case.model.js';
import ConsultationSchema from '../../wonback-api/src/schemas/Consultation.model.js';
import MemberSchema from '../../wonback-api/src/schemas/Member.model.js';
import NotificationSchema from '../../wonback-api/src/schemas/Notification.model.js';
import WageCalculationSchema from '../../wonback-api/src/schemas/WageCalculation.model.js';
import WorkLogSchema from '../../wonback-api/src/schemas/WorkLog.model.js';
import { WonbackBatchController } from './wonback-batch.controller.js';
import { WonbackBatchService } from './wonback-batch.service.js';

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
		ScheduleModule.forRoot(),
		DatabaseModule,
		MongooseModule.forFeature([
			{ name: 'Member', schema: MemberSchema },
			{ name: 'Case', schema: CaseSchema },
			{ name: 'WageCalculation', schema: WageCalculationSchema },
			{ name: 'WorkLog', schema: WorkLogSchema },
			{ name: 'Consultation', schema: ConsultationSchema },
			{ name: 'AgentProfile', schema: AgentProfileSchema },
			{ name: 'Notification', schema: NotificationSchema },
		]),
	],
	controllers: [WonbackBatchController],
	providers: [WonbackBatchService],
})
export class WonbackBatchModule {}
