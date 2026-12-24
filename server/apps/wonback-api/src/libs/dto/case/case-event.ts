import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { IsEnum, IsMongoId, ValidateNested } from 'class-validator';
import type { Types } from 'mongoose';
import { CaseEventType, CaseStatus } from '../../enums/case.enum.js';
import { IfSent } from '../../validators.js';
import { PageInquiry, TotalCounter } from '../common/pagination.js';

@ObjectType({ description: 'One line of the history of a case. Never changed or removed' })
export class CaseEvent {
	@Field(() => String)
	_id: Types.ObjectId;

	@Field(() => String)
	caseId: Types.ObjectId;

	@Field(() => String, { nullable: true, description: 'The member who did it. null = the system' })
	actorId: Types.ObjectId | null;

	@Field(() => CaseEventType)
	eventType: CaseEventType;

	@Field(() => CaseStatus, { nullable: true })
	fromStatus: CaseStatus | null;

	@Field(() => CaseStatus, { nullable: true })
	toStatus: CaseStatus | null;

	@Field(() => String, { nullable: true, description: 'The document or calculation that the event is about' })
	eventRefId: Types.ObjectId | null;

	@Field(() => Date)
	createdAt: Date;
}

@ObjectType()
export class CaseEvents {
	@Field(() => [CaseEvent])
	list: CaseEvent[];

	@Field(() => [TotalCounter])
	metaCounter: TotalCounter[];
}

@InputType()
export class CaseEventsSearch {
	@IsMongoId()
	@Field(() => String)
	caseId: string;

	@IfSent()
	@IsEnum(CaseEventType)
	@Field(() => CaseEventType, { nullable: true })
	eventType?: CaseEventType;
}

@InputType()
export class CaseEventsInquiry extends PageInquiry {
	@ValidateNested()
	@Type(() => CaseEventsSearch)
	@Field(() => CaseEventsSearch)
	search: CaseEventsSearch;
}
