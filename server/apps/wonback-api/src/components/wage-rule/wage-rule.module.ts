import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import WageRuleSchema from '../../schemas/WageRule.model.js';
import { AuthModule } from '../auth/auth.module.js';
import { WageRuleResolver } from './wage-rule.resolver.js';
import { WageRuleService } from './wage-rule.service.js';

@Module({
	imports: [AuthModule, MongooseModule.forFeature([{ name: 'WageRule', schema: WageRuleSchema }])],
	providers: [WageRuleResolver, WageRuleService],
	exports: [WageRuleService],
})
export class WageRuleModule {}
