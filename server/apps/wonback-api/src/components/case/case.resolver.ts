import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import type { Types } from 'mongoose';
import { Case, Cases, CaseSummaries, CaseSummary } from '../../libs/dto/case/case.js';
import { CaseEvents, CaseEventsInquiry } from '../../libs/dto/case/case-event.js';
import {
	AllCasesInquiry,
	CaseFiledInput,
	CaseInput,
	CaseResolveInput,
	CaseUpdate,
	MyCasesInquiry,
	OpenCasesInquiry,
} from '../../libs/dto/case/case.input.js';
import type { Member } from '../../libs/dto/member/member.js';
import { CaseEventType } from '../../libs/enums/case.enum.js';
import { ConsentScope } from '../../libs/enums/consultation.enum.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { CaseAccessService } from './case-access.service.js';
import { CaseEventService } from './case-event.service.js';
import { CaseService } from './case.service.js';

@Resolver()
export class CaseResolver {
	constructor(
		private readonly caseService: CaseService,
		private readonly caseAccessService: CaseAccessService,
		private readonly caseEventService: CaseEventService,
	) {}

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

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Query(() => Case, { description: 'The owner, and a specialist with the consent CASE_DETAIL' })
	public async getCase(
		@Args('caseId', { type: () => String }, ParseObjectIdPipe) caseId: Types.ObjectId,
		@AuthMember() viewer: Member,
	): Promise<Case> {
		const found = await this.caseAccessService.findFor(viewer, caseId, ConsentScope.CASE_DETAIL);
		await this.caseEventService.recordView(CaseEventType.CASE_VIEWED, found._id, viewer._id);
		return found;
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

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Case, { description: 'Shows the anonymous summary to verified specialists' })
	public async submitCase(
		@Args('caseId', { type: () => String }, ParseObjectIdPipe) caseId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Case> {
		return await this.caseService.submitCase(memberId, caseId);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Case, { description: 'Not open to specialists any more' })
	public async withdrawCase(
		@Args('caseId', { type: () => String }, ParseObjectIdPipe) caseId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Case> {
		return await this.caseService.withdrawCase(memberId, caseId);
	}

	/** AGENT **/

	@Roles([MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Query(() => CaseSummaries, { description: 'Verified specialists only' })
	public async getOpenCases(
		@Args('input') input: OpenCasesInquiry,
		@AuthMember('_id') agentId: Types.ObjectId,
	): Promise<CaseSummaries> {
		return await this.caseService.getOpenCases(agentId, input);
	}

	@Roles([MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Query(() => CaseSummary, { description: 'Verified specialists only' })
	public async getOpenCase(
		@Args('caseId', { type: () => String }, ParseObjectIdPipe) caseId: Types.ObjectId,
		@AuthMember('_id') agentId: Types.ObjectId,
	): Promise<CaseSummary> {
		return await this.caseService.getOpenCase(agentId, caseId);
	}

	@Roles([MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Mutation(() => CaseSummary, { description: 'Saves an open case, or takes it back' })
	public async likeTargetCase(
		@Args('caseId', { type: () => String }, ParseObjectIdPipe) caseId: Types.ObjectId,
		@AuthMember('_id') agentId: Types.ObjectId,
	): Promise<CaseSummary> {
		return await this.caseService.likeTargetCase(agentId, caseId);
	}

	/** ADMIN **/

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Query(() => CaseSummaries)
	public async getAllCasesByAdmin(@Args('input') input: AllCasesInquiry): Promise<CaseSummaries> {
		return await this.caseService.getAllCasesByAdmin(input);
	}

	@Roles([MemberType.ADMIN])
	@UseGuards(RolesGuard)
	@Mutation(() => CaseSummary, { description: 'Ends an open case or a consultation that breaks the rules' })
	public async closeCaseByAdmin(
		@Args('caseId', { type: () => String }, ParseObjectIdPipe) caseId: Types.ObjectId,
		@AuthMember('_id') adminId: Types.ObjectId,
	): Promise<CaseSummary> {
		return await this.caseService.closeCaseByAdmin(adminId, caseId);
	}
}
