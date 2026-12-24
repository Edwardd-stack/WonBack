import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import WageCalculationSchema from '../../schemas/WageCalculation.model.js';
import WorkLogSchema from '../../schemas/WorkLog.model.js';
import { AuthModule } from '../auth/auth.module.js';
import { CaseModule } from '../case/case.module.js';
import { WageRuleModule } from '../wage-rule/wage-rule.module.js';
import { WageCalculationResolver } from './wage-calculation.resolver.js';
import { WageCalculationService } from './wage-calculation.service.js';

@Module({
	imports: [
		AuthModule,
		CaseModule,
		WageRuleModule,
		MongooseModule.forFeature([
			{ name: 'WageCalculation', schema: WageCalculationSchema },
			{ name: 'WorkLog', schema: WorkLogSchema },
		]),
	],
	providers: [WageCalculationResolver, WageCalculationService],
	exports: [WageCalculationService],
})
export class WageCalculationModule {}
