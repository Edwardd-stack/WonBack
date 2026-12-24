import { UseGuards } from '@nestjs/common';
import { Args, Int, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import type { Types } from 'mongoose';
import { SignedUrl } from '../../libs/dto/evidence/evidence.js';
import { Petition } from '../../libs/dto/petition/petition.js';
import {
	PetitionConfirmInput,
	PetitionInput,
	PetitionReviewInput,
	PetitionUpdate,
} from '../../libs/dto/petition/petition.input.js';
import type { Member } from '../../libs/dto/member/member.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { PetitionService } from './petition.service.js';

@Resolver(() => Petition)
export class PetitionResolver {
	constructor(private readonly petitionService: PetitionService) {}

	@ResolveField(() => Int, { description: 'Raised by every change. Sent back with the confirmation' })
	public petitionVersion(@Parent() { __v }: Petition): number {
		return __v;
	}

	@Roles([MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Mutation(() => Petition, { description: 'Corrects the Korean text of a draft. Labour attorneys and lawyers only' })
	public async reviewPetition(
		@Args('input') input: PetitionReviewInput,
		@AuthMember() viewer: Member,
	): Promise<Petition> {
		return await this.petitionService.reviewPetition(viewer, input);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Petition, { description: 'One draft per case. The case needs a calculation' })
	public async createPetition(
		@Args('input') input: PetitionInput,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Petition> {
		return await this.petitionService.createPetition(memberId, input);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Petition, { description: 'Drafts only' })
	public async updatePetition(
		@Args('input') input: PetitionUpdate,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Petition> {
		return await this.petitionService.updatePetition(memberId, input);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Petition, {
		description: 'Suggests the Korean text of a draft and translates it back for comparison. Needs the AI consent',
	})
	public async translatePetition(
		@Args('petitionId', { type: () => String }, ParseObjectIdPipe) petitionId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Petition> {
		return await this.petitionService.translatePetition(memberId, petitionId);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Petition, { description: 'The worker has read the document. It cannot change after this' })
	public async confirmPetition(
		@Args('input') input: PetitionConfirmInput,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Petition> {
		return await this.petitionService.confirmPetition(memberId, input);
	}

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Query(() => [Petition], { description: 'Newest first' })
	public async getPetitions(
		@Args('caseId', { type: () => String }, ParseObjectIdPipe) caseId: Types.ObjectId,
		@AuthMember() viewer: Member,
	): Promise<Petition[]> {
		return await this.petitionService.getPetitions(viewer, caseId);
	}

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Query(() => SignedUrl, { description: 'A link to the PDF that works for 5 minutes. A draft is marked as one' })
	public async getPetitionPdf(
		@Args('petitionId', { type: () => String }, ParseObjectIdPipe) petitionId: Types.ObjectId,
		@AuthMember() viewer: Member,
	): Promise<SignedUrl> {
		return await this.petitionService.getPetitionPdf(viewer, petitionId);
	}
}
