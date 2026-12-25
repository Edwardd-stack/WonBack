import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import GraphQLUpload from 'graphql-upload/GraphQLUpload.mjs';
import type { FileUpload } from 'graphql-upload/processRequest.mjs';
import type { Types } from 'mongoose';
import { Evidence, Evidences, SignedUrl } from '../../libs/dto/evidence/evidence.js';
import {
	EvidenceDataConfirmInput,
	EvidenceInput,
	EvidencesInquiry,
	EvidenceUpdate,
} from '../../libs/dto/evidence/evidence.input.js';
import type { Member } from '../../libs/dto/member/member.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { ClosedInDemo } from '../auth/decorators/closed-in-demo.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { EvidenceService } from './evidence.service.js';

@Resolver()
export class EvidenceResolver {
	constructor(private readonly evidenceService: EvidenceService) {}

	@Roles([MemberType.USER])
	@ClosedInDemo()
	@UseGuards(RolesGuard)
	@Mutation(() => Evidence, { description: 'jpg, png or pdf, 10 MB at most' })
	public async evidenceUploader(
		@Args('file', { type: () => GraphQLUpload }) file: FileUpload,
		@Args('input') input: EvidenceInput,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Evidence> {
		return await this.evidenceService.evidenceUploader(memberId, file, input);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Evidence)
	public async updateEvidence(
		@Args('input') input: EvidenceUpdate,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Evidence> {
		return await this.evidenceService.updateEvidence(memberId, input);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Evidence, { description: 'Erases the file' })
	public async removeEvidence(
		@Args('evidenceId', { type: () => String }, ParseObjectIdPipe) evidenceId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Evidence> {
		return await this.evidenceService.removeEvidence(memberId, evidenceId);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Evidence, { description: 'Suggests the values of a contract or payslip. Needs the AI consent' })
	public async extractEvidence(
		@Args('evidenceId', { type: () => String }, ParseObjectIdPipe) evidenceId: Types.ObjectId,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Evidence> {
		return await this.evidenceService.extractEvidence(memberId, evidenceId);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Evidence, { description: 'Saves the values that the worker has checked. Works without the AI too' })
	public async confirmEvidenceData(
		@Args('input') input: EvidenceDataConfirmInput,
		@AuthMember('_id') memberId: Types.ObjectId,
	): Promise<Evidence> {
		return await this.evidenceService.confirmEvidenceData(memberId, input);
	}

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Query(() => Evidences)
	public async getEvidences(@Args('input') input: EvidencesInquiry, @AuthMember() viewer: Member): Promise<Evidences> {
		return await this.evidenceService.getEvidences(viewer, input);
	}

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Query(() => SignedUrl, { description: 'A link to the file that works for 5 minutes' })
	public async getEvidenceUrl(
		@Args('evidenceId', { type: () => String }, ParseObjectIdPipe) evidenceId: Types.ObjectId,
		@AuthMember() viewer: Member,
	): Promise<SignedUrl> {
		return await this.evidenceService.getEvidenceUrl(viewer, evidenceId);
	}
}
