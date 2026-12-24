import { UseGuards } from '@nestjs/common';
import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import type { Types } from 'mongoose';
import { Consultation, Consultations } from '../../libs/dto/consultation/consultation.js';
import {
	ConsultationAcceptInput,
	ConsultationProposalInput,
	ConsultationRequestInput,
	ConsultationsInquiry,
} from '../../libs/dto/consultation/consultation.input.js';
import {
	ConsultationMessage,
	ConsultationMessages,
	MessageInput,
	MessagesInquiry,
	MessageTranslateInput,
} from '../../libs/dto/consultation/message.js';
import type { Member } from '../../libs/dto/member/member.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AuthMember } from '../auth/decorators/auth-member.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { ConsultationService } from './consultation.service.js';
import { MessageService } from './message.service.js';

@Resolver()
export class ConsultationResolver {
	constructor(
		private readonly consultationService: ConsultationService,
		private readonly messageService: MessageService,
	) {}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Consultation, { description: 'Shares the chosen parts of the case when the specialist accepts' })
	public async requestConsultation(
		@Args('input') input: ConsultationRequestInput,
		@AuthMember() viewer: Member,
	): Promise<Consultation> {
		return await this.consultationService.requestConsultation(viewer, input);
	}

	@Roles([MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Mutation(() => Consultation, { description: 'Offers help for an open case. The worker decides' })
	public async proposeConsultation(
		@Args('input') input: ConsultationProposalInput,
		@AuthMember() viewer: Member,
	): Promise<Consultation> {
		return await this.consultationService.proposeConsultation(viewer, input);
	}

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Mutation(() => Consultation, { description: 'By the one who was asked' })
	public async acceptConsultation(
		@Args('input') input: ConsultationAcceptInput,
		@AuthMember() viewer: Member,
	): Promise<Consultation> {
		return await this.consultationService.acceptConsultation(viewer, input);
	}

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Mutation(() => Consultation, { description: 'By the one who was asked' })
	public async rejectConsultation(
		@Args('consultationId', { type: () => String }, ParseObjectIdPipe) consultationId: Types.ObjectId,
		@AuthMember() viewer: Member,
	): Promise<Consultation> {
		return await this.consultationService.rejectConsultation(viewer, consultationId);
	}

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Mutation(() => Consultation, { description: 'By the one who asked, while there is no answer' })
	public async cancelConsultation(
		@Args('consultationId', { type: () => String }, ParseObjectIdPipe) consultationId: Types.ObjectId,
		@AuthMember() viewer: Member,
	): Promise<Consultation> {
		return await this.consultationService.cancelConsultation(viewer, consultationId);
	}

	@Roles([MemberType.USER])
	@UseGuards(RolesGuard)
	@Mutation(() => Consultation, { description: 'Ends the access of the specialist at once' })
	public async revokeConsent(
		@Args('consultationId', { type: () => String }, ParseObjectIdPipe) consultationId: Types.ObjectId,
		@AuthMember() viewer: Member,
	): Promise<Consultation> {
		return await this.consultationService.revokeConsent(viewer, consultationId);
	}

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Mutation(() => Consultation)
	public async finishConsultation(
		@Args('consultationId', { type: () => String }, ParseObjectIdPipe) consultationId: Types.ObjectId,
		@AuthMember() viewer: Member,
	): Promise<Consultation> {
		return await this.consultationService.finishConsultation(viewer, consultationId);
	}

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Query(() => Consultations)
	public async getMyConsultations(
		@Args('input') input: ConsultationsInquiry,
		@AuthMember() viewer: Member,
	): Promise<Consultations> {
		return await this.consultationService.getMyConsultations(viewer, input);
	}

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Query(() => Consultation)
	public async getConsultation(
		@Args('consultationId', { type: () => String }, ParseObjectIdPipe) consultationId: Types.ObjectId,
		@AuthMember() viewer: Member,
	): Promise<Consultation> {
		return await this.consultationService.getConsultation(viewer, consultationId);
	}

	/** MESSAGES **/

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Mutation(() => ConsultationMessage)
	public async createMessage(
		@Args('input') input: MessageInput,
		@AuthMember() viewer: Member,
	): Promise<ConsultationMessage> {
		return await this.messageService.createMessage(viewer, input);
	}

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Query(() => ConsultationMessages, { description: 'Newest first' })
	public async getMessages(
		@Args('input') input: MessagesInquiry,
		@AuthMember() viewer: Member,
	): Promise<ConsultationMessages> {
		return await this.messageService.getMessages(viewer, input);
	}

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Mutation(() => Int, { description: 'Returns how many were new' })
	public async readMessages(
		@Args('consultationId', { type: () => String }, ParseObjectIdPipe) consultationId: Types.ObjectId,
		@AuthMember() viewer: Member,
	): Promise<number> {
		return await this.messageService.readMessages(viewer, consultationId);
	}

	@Roles([MemberType.USER, MemberType.AGENT])
	@UseGuards(RolesGuard)
	@Mutation(() => ConsultationMessage, { description: 'Needs the AI consent of the reader and of the writer' })
	public async translateMessage(
		@Args('input') input: MessageTranslateInput,
		@AuthMember() viewer: Member,
	): Promise<ConsultationMessage> {
		return await this.messageService.translateMessage(viewer, input);
	}
}
