import { Field, InputType, Int } from '@nestjs/graphql';
import type { DateString, MonthString } from '@wonback/wage-engine';
import { Type } from 'class-transformer';
import {
	ArrayNotEmpty,
	ArrayUnique,
	IsBoolean,
	IsEnum,
	IsInt,
	IsMongoId,
	IsOptional,
	Max,
	MaxLength,
	Min,
	ValidateNested,
} from 'class-validator';
import { MAX_CASE_AMOUNT } from '../../config.js';
import { CaseStatus, CaseType } from '../../enums/case.enum.js';
import { Language, Region } from '../../enums/common.enum.js';
import { Industry } from '../../enums/workplace.enum.js';
import { IfSent, IsCalendarDate, IsMonth } from '../../validators.js';
import { PageInquiry } from '../common/pagination.js';

@InputType()
export class CasePaymentInput {
	@IsMonth()
	@Field(() => String, { description: 'Month of the work, YYYY-MM, also when it was paid later' })
	month: MonthString;

	@IsInt()
	@Min(0)
	@Max(MAX_CASE_AMOUNT)
	@Field(() => Int, { description: 'Won, gross: before tax and insurance (세전)' })
	amount: number;
}

@InputType()
export class CaseInput {
	@IsMongoId()
	@Field(() => String)
	workplaceId: string;

	@ArrayNotEmpty()
	@ArrayUnique()
	@IsEnum(CaseType, { each: true })
	@Field(() => [CaseType])
	caseTypes: CaseType[];

	@IsEnum(Language)
	@Field(() => Language)
	caseLanguage: Language;

	@IsCalendarDate()
	@Field(() => String, { description: 'YYYY-MM-DD: the first day of a month, or the first working day' })
	casePeriodStart: DateString;

	@IsCalendarDate()
	@Field(() => String, { description: 'YYYY-MM-DD: the last day of a finished month, or the last working day' })
	casePeriodEnd: DateString;

	@IsInt()
	@Min(0)
	@Max(MAX_CASE_AMOUNT)
	@Field(() => Int, { description: 'Difference in won, as the worker sees it. 0 = only checking' })
	caseReportedAmount: number;

	@IfSent()
	@ArrayUnique(({ month }: CasePaymentInput) => month)
	@ValidateNested({ each: true })
	@Type(() => CasePaymentInput)
	@Field(() => [CasePaymentInput], { nullable: true, description: 'A month that is left out counts as unknown' })
	casePayments?: CasePaymentInput[];

	@IsOptional()
	@IsInt()
	@Min(0)
	@Max(MAX_CASE_AMOUNT)
	@Field(() => Int, { nullable: true, description: 'Severance pay already received. null = unknown' })
	caseSeverancePaid?: number | null;

	@IsOptional()
	@MaxLength(2000)
	@Field(() => String, { nullable: true })
	caseDesc?: string | null;
}

/** The workplace cannot be changed: another workplace is another case. */
@InputType()
export class CaseUpdate {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@IfSent()
	@ArrayNotEmpty()
	@ArrayUnique()
	@IsEnum(CaseType, { each: true })
	@Field(() => [CaseType], { nullable: true })
	caseTypes?: CaseType[];

	@IfSent()
	@IsEnum(Language)
	@Field(() => Language, { nullable: true })
	caseLanguage?: Language;

	@IfSent()
	@IsCalendarDate()
	@Field(() => String, { nullable: true })
	casePeriodStart?: DateString;

	@IfSent()
	@IsCalendarDate()
	@Field(() => String, { nullable: true })
	casePeriodEnd?: DateString;

	@IfSent()
	@IsInt()
	@Min(0)
	@Max(MAX_CASE_AMOUNT)
	@Field(() => Int, { nullable: true })
	caseReportedAmount?: number;

	@IfSent()
	@ArrayUnique(({ month }: CasePaymentInput) => month)
	@ValidateNested({ each: true })
	@Type(() => CasePaymentInput)
	@Field(() => [CasePaymentInput], { nullable: true, description: 'Replaces the whole list' })
	casePayments?: CasePaymentInput[];

	@IsOptional()
	@IsInt()
	@Min(0)
	@Max(MAX_CASE_AMOUNT)
	@Field(() => Int, { nullable: true, description: 'Severance pay already received. null = unknown' })
	caseSeverancePaid?: number | null;

	@IsOptional()
	@MaxLength(2000)
	@Field(() => String, { nullable: true })
	caseDesc?: string | null;
}

@InputType()
export class CaseFiledInput {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@IsCalendarDate()
	@Field(() => String, { description: 'Korean day on which the worker filed, YYYY-MM-DD' })
	filedAt: DateString;
}

@InputType()
export class CaseResolveInput {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@IsInt()
	@Min(0)
	@Max(MAX_CASE_AMOUNT)
	@Field(() => Int, { description: 'Won, agreed and paid. 0 = the pay was correct' })
	caseSettledAmount: number;
}

@InputType()
export class MyCasesSearch {
	@IfSent()
	@IsMongoId()
	@Field(() => String, { nullable: true })
	workplaceId?: string;

	@IfSent()
	@IsEnum(CaseStatus)
	@Field(() => CaseStatus, { nullable: true })
	caseStatus?: CaseStatus;
}

@InputType()
export class MyCasesInquiry extends PageInquiry {
	@ValidateNested()
	@Type(() => MyCasesSearch)
	@Field(() => MyCasesSearch)
	search: MyCasesSearch;
}

@InputType()
export class AllCasesSearch {
	@IfSent()
	@IsEnum(CaseStatus)
	@Field(() => CaseStatus, { nullable: true })
	caseStatus?: CaseStatus;

	@IfSent()
	@IsEnum(Region)
	@Field(() => Region, { nullable: true })
	caseRegion?: Region;

	@IfSent()
	@IsEnum(Industry)
	@Field(() => Industry, { nullable: true })
	caseIndustry?: Industry;
}

@InputType()
export class AllCasesInquiry extends PageInquiry {
	@ValidateNested()
	@Type(() => AllCasesSearch)
	@Field(() => AllCasesSearch)
	search: AllCasesSearch;
}

@InputType()
export class OpenCasesSearch {
	@IfSent()
	@IsEnum(Region)
	@Field(() => Region, { nullable: true })
	caseRegion?: Region;

	@IfSent()
	@IsEnum(Industry)
	@Field(() => Industry, { nullable: true })
	caseIndustry?: Industry;

	@IfSent()
	@IsEnum(Language)
	@Field(() => Language, { nullable: true })
	caseLanguage?: Language;

	@IfSent()
	@IsEnum(CaseType)
	@Field(() => CaseType, { nullable: true })
	caseType?: CaseType;

	@IfSent()
	@IsBoolean()
	@Field(() => Boolean, { nullable: true, description: 'Only the cases that the specialist has saved' })
	isLiked?: boolean;
}

@InputType()
export class OpenCasesInquiry extends PageInquiry {
	@ValidateNested()
	@Type(() => OpenCasesSearch)
	@Field(() => OpenCasesSearch)
	search: OpenCasesSearch;
}
