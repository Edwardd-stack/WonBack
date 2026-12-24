import { Field, InputType } from '@nestjs/graphql';
import type { DateString } from '@wonback/wage-engine';
import { Type } from 'class-transformer';
import { Equals, IsEnum, IsMongoId, IsOptional, Length, Matches, ValidateNested } from 'class-validator';
import { NOT_BLANK } from '../../config.js';
import { Message } from '../../enums/common.enum.js';
import { EvidenceType } from '../../enums/evidence.enum.js';
import { IfSent, IsCalendarDate } from '../../validators.js';
import { PageInquiry } from '../common/pagination.js';
import { EvidenceData } from './evidence-data.js';

@InputType()
export class EvidenceInput {
	@IsMongoId()
	@Field(() => String)
	workplaceId: string;

	@IsOptional()
	@IsMongoId()
	@Field(() => String, { nullable: true })
	caseId?: string | null;

	@IsEnum(EvidenceType)
	@Field(() => EvidenceType)
	evidenceType: EvidenceType;

	@Matches(NOT_BLANK)
	@Length(1, 100)
	@Field(() => String)
	evidenceTitle: string;

	@IsOptional()
	@IsCalendarDate()
	@Field(() => String, { nullable: true, description: 'Date on the document, YYYY-MM-DD' })
	evidenceDate?: DateString | null;

	@Equals(true, { message: Message.MASK_CONFIRMATION_REQUIRED })
	@Field(() => Boolean, { description: 'The worker has hidden registration and passport numbers. Must be true' })
	evidenceMaskConfirmed: boolean;
}

/** The file cannot be replaced: another file is another document. */
@InputType()
export class EvidenceUpdate {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@IsOptional()
	@IsMongoId()
	@Field(() => String, { nullable: true, description: 'null takes the document out of the case' })
	caseId?: string | null;

	@IfSent()
	@IsEnum(EvidenceType)
	@Field(() => EvidenceType, { nullable: true })
	evidenceType?: EvidenceType;

	@IfSent()
	@Matches(NOT_BLANK)
	@Length(1, 100)
	@Field(() => String, { nullable: true })
	evidenceTitle?: string;

	@IsOptional()
	@IsCalendarDate()
	@Field(() => String, { nullable: true })
	evidenceDate?: DateString | null;
}

@InputType()
export class EvidenceDataConfirmInput {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@ValidateNested()
	@Type(() => EvidenceData)
	@Field(() => EvidenceData)
	data: EvidenceData;
}

@InputType()
export class EvidenceSearch {
	@IfSent()
	@IsMongoId()
	@Field(() => String, { nullable: true })
	workplaceId?: string;

	@IfSent()
	@IsMongoId()
	@Field(() => String, { nullable: true })
	caseId?: string;

	@IfSent()
	@IsEnum(EvidenceType)
	@Field(() => EvidenceType, { nullable: true })
	evidenceType?: EvidenceType;
}

@InputType()
export class EvidencesInquiry extends PageInquiry {
	@ValidateNested()
	@Type(() => EvidenceSearch)
	@Field(() => EvidenceSearch)
	search: EvidenceSearch;
}
