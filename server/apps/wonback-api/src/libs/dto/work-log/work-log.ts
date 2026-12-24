import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { DateString } from '@wonback/wage-engine';
import type { Types } from 'mongoose';
import { WorkDayType, WorkSource, WorkStatus } from '../../enums/work-log.enum.js';

@ObjectType({ description: 'One shift, or one day without work' })
export class WorkLog {
	@Field(() => String)
	_id: Types.ObjectId;

	memberId: Types.ObjectId;

	@Field(() => String)
	workplaceId: Types.ObjectId;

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

	@Field(() => WorkSource)
	workSource: WorkSource;

	deletedAt: Date | null;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;
}
