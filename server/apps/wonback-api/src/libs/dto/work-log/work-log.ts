import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { DateString } from '@wonback/wage-engine';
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
