import { Field, Float, InputType, Int, PartialType } from '@nestjs/graphql';
import type { DateString } from '@wonback/wage-engine';
import { Type } from 'class-transformer';
import {
	ArrayMaxSize,
	ArrayNotEmpty,
	ArrayUnique,
	IsBoolean,
	IsEnum,
	IsIn,
	IsInt,
	IsMongoId,
	IsOptional,
	IsPositive,
	Length,
	Matches,
	Max,
	MaxLength,
	Min,
	ValidateNested,
} from 'class-validator';
import { Region } from '../../enums/common.enum.js';
import { ExemptType, Industry, WageType, Weekday, WorkplaceSize } from '../../enums/workplace.enum.js';
import { IfSent, IsCalendarDate } from '../../validators.js';

const MAX_WON = 100_000_000;
/** Starts with something other than a space. */
const NOT_BLANK = /^\S/;

@InputType()
export class WageAllowanceInput {
	@Matches(NOT_BLANK)
	@Length(1, 50)
	@Field(() => String)
	name: string;

	@IsInt()
	@Min(1)
	@Max(MAX_WON)
	@Field(() => Int, { description: 'Won per month' })
	amount: number;

	@IsBoolean()
	@Field(() => Boolean)
	isOrdinary: boolean;
}

/** Limits follow the wage engine, so every saved workplace can be calculated. */
@InputType()
export class WorkplaceInput {
	@Matches(NOT_BLANK)
	@Length(1, 100)
	@Field(() => String)
	workplaceName: string;

	@IsOptional()
	@MaxLength(200)
	@Field(() => String, { nullable: true })
	workplaceAddress?: string | null;

	@IsEnum(Region)
	@Field(() => Region)
	workplaceRegion: Region;

	@IsEnum(Industry)
	@Field(() => Industry)
	workplaceIndustry: Industry;

	@IsEnum(WorkplaceSize)
	@Field(() => WorkplaceSize)
	workplaceSize: WorkplaceSize;

	@IsEnum(ExemptType)
	@Field(() => ExemptType)
	workplaceExemptType: ExemptType;

	@IsOptional()
	@MaxLength(100)
	@Field(() => String, { nullable: true })
	employerName?: string | null;

	@IsOptional()
	@Matches(/^[\d+() -]{8,20}$/, { message: 'employerPhone must be a phone number' })
	@Field(() => String, { nullable: true })
	employerPhone?: string | null;

	@IsEnum(WageType)
	@Field(() => WageType)
	wageType: WageType;

	@IsInt()
	@Min(1)
	@Max(MAX_WON)
	@Field(() => Int, { description: 'Won per hour, day or month, depending on wageType' })
	wageAmount: number;

	@IfSent()
	@ArrayMaxSize(20)
	@ValidateNested({ each: true })
	@Type(() => WageAllowanceInput)
	@Field(() => [WageAllowanceInput], { nullable: true })
	wageAllowances?: WageAllowanceInput[];

	@IsOptional()
	@IsBoolean()
	@Field(() => Boolean, { nullable: true })
	wageIncludesWeeklyHoliday?: boolean | null;

	@IsPositive()
	@Max(40)
	@Field(() => Float, { description: 'Agreed hours per week, 40 at most' })
	weeklyHours: number;

	@ArrayNotEmpty()
	@ArrayUnique()
	@IsEnum(Weekday, { each: true })
	@Field(() => [Weekday])
	workDays: Weekday[];

	@IsOptional()
	@IsEnum(Weekday)
	@Field(() => Weekday, { nullable: true })
	weeklyHolidayDay?: Weekday | null;

	@IsInt()
	@Min(1)
	@Max(31)
	@Field(() => Int)
	payDay: number;

	@IsOptional()
	@IsIn([0, 1])
	@Field(() => Int, { nullable: true, description: '0 = paid in the same month, 1 = in the next month' })
	payMonthOffset?: number | null;

	@IsInt()
	@Min(0)
	@Max(480)
	@Field(() => Int, { description: 'Usual free break. Waiting time is not a break' })
	breakMinutes: number;

	@IsBoolean()
	@Field(() => Boolean)
	hasContract: boolean;

	@IsOptional()
	@IsInt()
	@Min(1)
	@Max(120)
	@Field(() => Int, { nullable: true })
	contractMonths?: number | null;

	@IsOptional()
	@IsInt()
	@Min(0)
	@Max(12)
	@Field(() => Int, { nullable: true })
	probationMonths?: number | null;

	@IsOptional()
	@IsBoolean()
	@Field(() => Boolean, { nullable: true })
	overtimeClause?: boolean | null;

	@IsOptional()
	@IsBoolean()
	@Field(() => Boolean, { nullable: true })
	isSimpleLabor?: boolean | null;

	@IsOptional()
	@IsBoolean()
	@Field(() => Boolean, { nullable: true })
	hasDepartureInsurance?: boolean | null;

	@IsCalendarDate()
	@Field(() => String, { description: 'First working day, YYYY-MM-DD' })
	startedAt: DateString;

	@IsOptional()
	@IsCalendarDate()
	@Field(() => String, { nullable: true, description: 'Last working day, YYYY-MM-DD' })
	endedAt?: DateString | null;
}

/** Fields that `WorkplaceInput` requires can be left out here, but not cleared with null. */
@InputType()
export class WorkplaceUpdate extends PartialType(WorkplaceInput, { skipNullProperties: false }) {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@IfSent()
	@IsCalendarDate()
	@Field(() => String, {
		nullable: true,
		description: 'workplaceSize applies from this day on. Earlier days keep their size in workplaceSizeHistory',
	})
	workplaceSizeChangedAt?: DateString;
}
