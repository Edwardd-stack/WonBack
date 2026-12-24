import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import type { DateString } from '@wonback/wage-engine';
import type { Types } from 'mongoose';
import { Region } from '../../enums/common.enum.js';
import { ExemptType, Industry, WageType, Weekday, WorkplaceSize } from '../../enums/workplace.enum.js';
import { TotalCounter } from '../common/pagination.js';

@ObjectType()
export class WageAllowance {
	@Field(() => String)
	name: string;

	@Field(() => Int, { description: 'Won per month' })
	amount: number;

	@Field(() => Boolean, { description: 'Counts toward the ordinary wage (통상임금)' })
	isOrdinary: boolean;
}

@ObjectType({ description: 'A past period with a different number of employees, both days included' })
export class WorkplaceSizePeriod {
	@Field(() => String)
	from: DateString;

	@Field(() => String)
	to: DateString;

	@Field(() => WorkplaceSize)
	size: WorkplaceSize;
}

@ObjectType({ description: 'Seen by its owner only. null means "the worker does not know"' })
export class Workplace {
	@Field(() => String)
	_id: Types.ObjectId;

	memberId: Types.ObjectId;

	@Field(() => String)
	workplaceName: string;

	@Field(() => String, { nullable: true })
	workplaceAddress: string | null;

	@Field(() => Region)
	workplaceRegion: Region;

	@Field(() => Industry)
	workplaceIndustry: Industry;

	@Field(() => WorkplaceSize, { description: 'Current size' })
	workplaceSize: WorkplaceSize;

	@Field(() => [WorkplaceSizePeriod])
	workplaceSizeHistory: WorkplaceSizePeriod[];

	@Field(() => ExemptType)
	workplaceExemptType: ExemptType;

	@Field(() => String, { nullable: true })
	employerName: string | null;

	@Field(() => String, { nullable: true })
	employerPhone: string | null;

	@Field(() => WageType)
	wageType: WageType;

	@Field(() => Int)
	wageAmount: number;

	@Field(() => [WageAllowance])
	wageAllowances: WageAllowance[];

	@Field(() => Boolean, { nullable: true })
	wageIncludesWeeklyHoliday: boolean | null;

	@Field(() => Float)
	weeklyHours: number;

	@Field(() => [Weekday])
	workDays: Weekday[];

	@Field(() => Weekday, { nullable: true })
	weeklyHolidayDay: Weekday | null;

	@Field(() => Int)
	payDay: number;

	@Field(() => Int, { nullable: true })
	payMonthOffset: number | null;

	@Field(() => Int)
	breakMinutes: number;

	@Field(() => Boolean)
	hasContract: boolean;

	@Field(() => Int, { nullable: true })
	contractMonths: number | null;

	@Field(() => Int, { nullable: true })
	probationMonths: number | null;

	@Field(() => Boolean, { nullable: true })
	overtimeClause: boolean | null;

	@Field(() => Boolean, { nullable: true })
	isSimpleLabor: boolean | null;

	@Field(() => Boolean, { nullable: true })
	hasDepartureInsurance: boolean | null;

	@Field(() => String)
	startedAt: DateString;

	@Field(() => String, { nullable: true })
	endedAt: DateString | null;

	deletedAt: Date | null;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;
}

@ObjectType()
export class Workplaces {
	@Field(() => [Workplace])
	list: Workplace[];

	@Field(() => [TotalCounter])
	metaCounter: TotalCounter[];
}
