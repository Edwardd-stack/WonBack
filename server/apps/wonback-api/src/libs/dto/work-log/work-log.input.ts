import { Field, InputType, Int, OmitType, PartialType } from '@nestjs/graphql';
import type { DateString, MonthString } from '@wonback/wage-engine';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsMongoId, IsOptional, Max, MaxLength, Min, ValidateNested } from 'class-validator';
import { WorkDayType, WorkStatus } from '../../enums/work-log.enum.js';
import { IfSent, IsCalendarDate, IsInstant, IsMonth } from '../../validators.js';
import { PageInquiry } from '../common/pagination.js';

@InputType()
export class WorkLogInput {
	@IsMongoId()
	@Field(() => String)
	workplaceId: string;

	@IsCalendarDate()
	@Field(() => String, { description: 'Korean calendar day the shift starts on, YYYY-MM-DD' })
	workDate: DateString;

	@IsEnum(WorkStatus)
	@Field(() => WorkStatus)
	workStatus: WorkStatus;

	@IfSent()
	@IsInstant()
	@Field(() => String, { nullable: true, description: 'Required for WORKED. ISO 8601 with an offset' })
	workStartAt?: string;

	@IfSent()
	@IsInstant()
	@Field(() => String, { nullable: true, description: 'Required for WORKED. ISO 8601 with an offset' })
	workEndAt?: string;

	@IfSent()
	@IsInt()
	@Min(0)
	@Max(1440)
	@Field(() => Int, { nullable: true, description: 'Default: the usual break of the workplace' })
	workBreakMinutes?: number;

	@IfSent()
	@IsEnum(WorkDayType)
	@Field(() => WorkDayType, {
		nullable: true,
		description: 'Default: from the agreed week. Applies to every shift of the day',
	})
	workDayType?: WorkDayType;

	@IsOptional()
	@MaxLength(500)
	@Field(() => String, { nullable: true })
	workMemo?: string | null;
}

/** Only the sent fields change. The workplace cannot. */
@InputType()
export class WorkLogUpdate extends PartialType(OmitType(WorkLogInput, ['workplaceId']), { skipNullProperties: false }) {
	@IsMongoId()
	@Field(() => String)
	_id: string;
}

@InputType()
export class WorkLogSearch {
	@IsMongoId()
	@Field(() => String)
	workplaceId: string;

	@IfSent()
	@IsMongoId()
	@Field(() => String, { nullable: true, description: 'Only the period of this case. Required for a specialist' })
	caseId?: string;

	@IfSent()
	@IsCalendarDate()
	@Field(() => String, { nullable: true, description: 'First day, YYYY-MM-DD' })
	from?: DateString;

	@IfSent()
	@IsCalendarDate()
	@Field(() => String, { nullable: true, description: 'Last day, YYYY-MM-DD' })
	to?: DateString;
}

@InputType()
export class WorkLogsInquiry extends PageInquiry {
	@ValidateNested()
	@Type(() => WorkLogSearch)
	@Field(() => WorkLogSearch)
	search: WorkLogSearch;
}

@InputType()
export class WorkLogSummaryInput {
	@IsMongoId()
	@Field(() => String)
	workplaceId: string;

	@IsMonth()
	@Field(() => String, { description: 'Korean calendar month, YYYY-MM' })
	month: MonthString;
}
