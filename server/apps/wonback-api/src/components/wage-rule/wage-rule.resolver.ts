import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import type { Types } from 'mongoose';
import { WageRule } from '../../libs/dto/wage-rule/wage-rule.js';
import { WageRuleInput, WageRuleUpdate } from '../../libs/dto/wage-rule/wage-rule.input.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { WageRuleService } from './wage-rule.service.js';

@Resolver()
export class WageRuleResolver {
	constructor(private readonly wageRuleService: WageRuleService) {}

	/** Open to everyone: workers and employers see the same numbers. */
	@Query(() => [WageRule], { description: 'Oldest first' })
	public async getWageRules(): Promise<WageRule[]> {
		return await this.wageRuleService.getWageRules();
	}

	/** ADMIN **/

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Mutation(() => WageRule)
	public async createWageRuleByAdmin(
		@Args('input') input: WageRuleInput,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<WageRule> {
		return await this.wageRuleService.createWageRuleByAdmin(memberId, input);
	}

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Mutation(() => WageRule, { description: 'Only while no calculation has used the rule' })
	public async updateWageRuleByAdmin(
		@Args('input') input: WageRuleUpdate,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<WageRule> {
		return await this.wageRuleService.updateWageRuleByAdmin(memberId, input);
	}
}
