import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { Direction } from '../../enums/common.enum.js';

/** Shared part of every list request. Each list adds its own `sort` and `search`. */
@InputType({ isAbstract: true })
export abstract class PageInquiry {
	@IsInt()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsInt()
	@Min(1)
	@Max(50)
	@Field(() => Int)
	limit: number;

	@IsOptional()
	@IsEnum(Direction)
	@Field(() => Direction, { nullable: true })
	direction?: Direction;
}

/** For lists without a filter. */
@InputType()
export class OrdinaryInquiry extends PageInquiry {}

@ObjectType()
export class TotalCounter {
	@Field(() => Int)
	total: number;
}
