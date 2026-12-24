import { applyDecorators } from '@nestjs/common';
import { Field, InputType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { ArrayContains, ArrayUnique, IsEnum, IsMongoId, Length, Matches, ValidateNested } from 'class-validator';
import { NOT_BLANK } from '../../config.js';
import { ConsentScope, ConsultationStatus } from '../../enums/consultation.enum.js';
import { IfSent } from '../../validators.js';
import { PageInquiry } from '../common/pagination.js';

/** The rest makes no sense without the case itself. */
const IsScopes = () =>
	applyDecorators(ArrayUnique(), IsEnum(ConsentScope, { each: true }), ArrayContains([ConsentScope.CASE_DETAIL]));

@InputType()
export class ConsultationRequestInput {
	@IsMongoId()
	@Field(() => String)
	caseId: string;

	@IsMongoId()
	@Field(() => String, { description: 'memberId of a verified specialist' })
	agentId: string;

	@IsScopes()
	@Field(() => [ConsentScope], { description: 'What the specialist may see after accepting. CASE_DETAIL is required' })
	consentScopes: ConsentScope[];

	@Length(1, 1000)
	@Matches(NOT_BLANK)
	@Field(() => String)
	consultationMessage: string;
}

@InputType()
export class ConsultationProposalInput {
	@IsMongoId()
	@Field(() => String)
	caseId: string;

	@Length(1, 1000)
	@Matches(NOT_BLANK)
	@Field(() => String)
	consultationMessage: string;
}

@InputType()
export class ConsultationAcceptInput {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@IfSent()
	@IsScopes()
	@Field(() => [ConsentScope], { nullable: true, description: 'Required from the worker, who decides what to share' })
	consentScopes?: ConsentScope[];
}

@InputType()
export class ConsultationsSearch {
	@IfSent()
	@IsEnum(ConsultationStatus)
	@Field(() => ConsultationStatus, { nullable: true })
	consultationStatus?: ConsultationStatus;

	@IfSent()
	@IsMongoId()
	@Field(() => String, { nullable: true })
	caseId?: string;
}

@InputType()
export class ConsultationsInquiry extends PageInquiry {
	@ValidateNested()
	@Type(() => ConsultationsSearch)
	@Field(() => ConsultationsSearch)
	search: ConsultationsSearch;
}
