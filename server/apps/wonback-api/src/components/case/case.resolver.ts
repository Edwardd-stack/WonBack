import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import type { Types } from 'mongoose';
import { Case, Cases, CaseSummaries } from '../../libs/dto/case/case.js';
import { CaseEvents, CaseEventsInquiry } from '../../libs/dto/case/case-event.js';
import {
	AllCasesInquiry,
	CaseFiledInput,
	CaseInput,
	CaseResolveInput,
	CaseUpdate,
	MyCasesInquiry,
} from '../../libs/dto/case/case.input.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { CaseService } from './case.service.js';

@Resolver()
export class CaseResolver {
	constructor(private readonly caseService: CaseService) {}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Case)
	public async createCase(@Args('input') input: CaseInput, @AuthMember('_id') memberId: Types.ObjectId): Promise<Case> {
		return await this.caseService.createCase(memberId, input);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Case, { description: 'Until the case is filed' })
	public async updateCase(
		@Args('input') input: CaseUpdate,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Case> {
		return await this.caseService.updateCase(memberId, input);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Query(() => Case)
	public async getCase(
		@Args('caseId', { type: () => String }, ParseObjectIdPipe) caseId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Case> {
		return await this.caseService.getCase(memberId, caseId);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Query(() => Cases)
	public async getMyCases(
		@Args('input') input: MyCasesInquiry,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Cases> {
		return await this.caseService.getMyCases(memberId, input);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Case, { description: 'Drafts only' })
	public async removeCase(
		@Args('caseId', { type: () => String }, ParseObjectIdPipe) caseId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Case> {
		return await this.caseService.removeCase(memberId, caseId);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Case, { description: 'A mark only. The worker files personally' })
	public async markCaseFiled(
		@Args('input') input: CaseFiledInput,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Case> {
		return await this.caseService.markCaseFiled(memberId, input);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Case, { description: 'After filing, with the amount that was paid' })
	public async resolveCase(
		@Args('input') input: CaseResolveInput,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Case> {
		return await this.caseService.resolveCase(memberId, input);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Case, { description: 'Ends the case without a result' })
	public async closeCase(
		@Args('caseId', { type: () => String }, ParseObjectIdPipe) caseId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Case> {
		return await this.caseService.closeCase(memberId, caseId);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Query(() => CaseEvents, { description: 'Who changed or opened the case, and when' })
	public async getCaseEvents(
		@Args('input') input: CaseEventsInquiry,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<CaseEvents> {
		return await this.caseService.getCaseEvents(memberId, input);
	}

	/** ADMIN **/

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Query(() => CaseSummaries)
	public async getAllCasesByAdmin(@Args('input') input: AllCasesInquiry): Promise<CaseSummaries> {
		return await this.caseService.getAllCasesByAdmin(input);
	}
}
