import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { DateString, DaySummary, MonthString, MonthSummary } from '@wonback/wage-engine';
import type { Types } from 'mongoose';
import { WorkDayType, WorkSource, WorkStatus } from '../../enums/work-log.enum.js';
import { TotalCounter } from '../common/pagination.js';

/** What a worker can correct, and what the history keeps. */
@ObjectType({ isAbstract: true })
export abstract class WorkLogValues {
	@Field(() => String, { description: 'Korean calendar day the shift starts on, YYYY-MM-DD' })
	workDate: DateString;

	@Field(() => WorkStatus)
	workStatus: WorkStatus;

	@Field(() => Date, { nullable: true })
	workStartAt: Date | null;

	@Field(() => Date, { nullable: true, description: 'null while the shift is still open' })
	workEndAt: Date | null;

	@Field(() => Int)
	workBreakMinutes: number;

	@Field(() => WorkDayType)
	workDayType: WorkDayType;

	@Field(() => String, { nullable: true })
	workMemo: string | null;
}

@ObjectType({ description: 'The values before a correction' })
export class WorkLogChange extends WorkLogValues {
	@Field(() => Date)
	changedAt: Date;
}

@ObjectType({ description: 'One shift, or one day without work' })
export class WorkLog extends WorkLogValues {
	@Field(() => String)
	_id: Types.ObjectId;

	memberId: Types.ObjectId;

	@Field(() => String)
	workplaceId: Types.ObjectId;

	@Field(() => WorkSource)
	workSource: WorkSource;

	@Field(() => [WorkLogChange], { description: 'Oldest first. Empty when the record was never corrected' })
	workHistory: WorkLogChange[];

	deletedAt: Date | null;

	/** Raised by every write, so an edit based on old values is refused. */
	__v: number;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;
}

@ObjectType()
export class WorkLogs {
	@Field(() => [WorkLog])
	list: WorkLog[];

	@Field(() => [TotalCounter])
	metaCounter: TotalCounter[];
}

@ObjectType()
export class WorkDaySummary implements DaySummary {
	@Field(() => String)
	date: DateString;

	@Field(() => Int)
	regularMinutes: number;

	@Field(() => Int)
	overtimeMinutes: number;

	@Field(() => Int)
	holidayMinutes: number;

	@Field(() => Int, { description: 'Already part of the minutes above' })
	nightMinutes: number;
}

@ObjectType({
	description: 'Split by the same rules as the wage calculation. A shift belongs to the month it starts in',
})
export class WorkLogSummary implements MonthSummary {
	@Field(() => String)
	month: MonthString;

	@Field(() => Int, { description: 'regular + overtime + holiday' })
	workedMinutes: number;

	@Field(() => Int)
	regularMinutes: number;

	@Field(() => Int, { description: 'Over 8 hours a day, over 40 a week, or over the agreed part-time hours' })
	overtimeMinutes: number;

	@Field(() => Int, { description: 'Work on a legal holiday' })
	holidayMinutes: number;

	@Field(() => Int, { description: '22:00-06:00, already part of the minutes above' })
	nightMinutes: number;

	@Field(() => Int)
	workedDays: number;

	@Field(() => Int)
	absentDays: number;

	@Field(() => Int)
	paidLeaveDays: number;

	@Field(() => Int)
	employerClosedDays: number;

	@Field(() => Int, { description: 'Shifts without an end, not counted in the hours' })
	openShifts: number;

	@Field(() => Boolean, {
		description: 'The split depends on the number of employees, which is unknown. Shown as for a workplace under 5',
	})
	needsWorkplaceSize: boolean;

	@Field(() => [WorkDaySummary], { description: 'Days with finished work, in order' })
	days: WorkDaySummary[];
}
