import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { LEGAL_BASIS } from '@wonback/wage-engine';
import type { Types } from 'mongoose';
import { LegalSource, WageCalculation, WageItem } from '../../libs/dto/wage-calculation/wage-calculation.js';
import type { Member } from '../../libs/dto/member/member.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { WageCalculationService } from './wage-calculation.service.js';

@Resolver(() => WageItem)
export class WageCalculationResolver {
	constructor(private readonly wageCalculationService: WageCalculationService) {}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => WageCalculation, { description: 'Calculated from the records and wage rules, without AI' })
	public async calculateWage(
		@Args('caseId', { type: () => String }, ParseObjectIdPipe) caseId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<WageCalculation> {
		return await this.wageCalculationService.calculateWage(memberId, caseId);
	}

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Query(() => [WageCalculation], { description: 'Newest first' })
	public async getWageCalculations(
		@Args('caseId', { type: () => String }, ParseObjectIdPipe) caseId: Types.ObjectId,
		@AuthMember() viewer: Member,
	): Promise<WageCalculation[]> {
		return await this.wageCalculationService.getWageCalculations(viewer, caseId);
	}

	@ResolveField(() => [LegalSource])
	public sources(@Parent() item: WageItem): LegalSource[] {
		return item.basis.map((code) => LEGAL_BASIS[code]);
	}
}
