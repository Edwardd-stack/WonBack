import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { DateString } from '@wonback/wage-engine';
import type { Types } from 'mongoose';
import { CaseAmountRange, CaseStatus, CaseType } from '../../enums/case.enum.js';
import { Language, Region } from '../../enums/common.enum.js';
import { Industry } from '../../enums/workplace.enum.js';
import { TotalCounter } from '../common/pagination.js';

@ObjectType({ description: 'A question about the pay of one period. Seen by its owner only' })
export class Case {
	@Field(() => String)
	_id: Types.ObjectId;

	memberId: Types.ObjectId;

	@Field(() => String)
	workplaceId: Types.ObjectId;

	@Field(() => CaseStatus)
	caseStatus: CaseStatus;

	@Field(() => [CaseType])
	caseTypes: CaseType[];

	@Field(() => Region, { description: 'Copied from the workplace' })
	caseRegion: Region;

	@Field(() => Industry, { description: 'Copied from the workplace' })
	caseIndustry: Industry;

	@Field(() => Language)
	caseLanguage: Language;

	@Field(() => String)
	casePeriodStart: DateString;

	@Field(() => String)
	casePeriodEnd: DateString;

	@Field(() => Int, { description: 'Difference in won, as the worker sees it' })
	caseReportedAmount: number;

	@Field(() => Int, { nullable: true, description: 'Won, agreed and paid' })
	caseSettledAmount: number | null;

	@Field(() => String, { nullable: true })
	caseDesc: string | null;

	@Field(() => String, { nullable: true, description: 'Korean day on which the worker filed, YYYY-MM-DD' })
	filedAt: DateString | null;

	@Field(() => Date, { nullable: true })
	resolvedAt: Date | null;

	deletedAt: Date | null;

	/** Version of the record, raised by every change. */
	__v: number;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;
}

@ObjectType()
export class Cases {
	@Field(() => [Case])
	list: Case[];

	@Field(() => [TotalCounter])
	metaCounter: TotalCounter[];
}

@ObjectType({ description: 'Anonymous: no name, workplace, exact amount, exact dates or free text' })
export class CaseSummary {
	@Field(() => String)
	_id: Types.ObjectId;

	@Field(() => CaseStatus)
	caseStatus: CaseStatus;

	@Field(() => [CaseType])
	caseTypes: CaseType[];

	@Field(() => Region)
	caseRegion: Region;

	@Field(() => Industry)
	caseIndustry: Industry;

	@Field(() => Language)
	caseLanguage: Language;

	@Field(() => CaseAmountRange)
	caseAmountRange: CaseAmountRange;

	@Field(() => Int)
	casePeriodMonths: number;
}

@ObjectType()
export class CaseSummaries {
	@Field(() => [CaseSummary])
	list: CaseSummary[];

	@Field(() => [TotalCounter])
	metaCounter: TotalCounter[];
}
