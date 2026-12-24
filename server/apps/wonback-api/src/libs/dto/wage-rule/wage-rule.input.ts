import { Field, Float, InputType, Int } from '@nestjs/graphql';
import type { DateString } from '@wonback/wage-engine';
import { ArrayNotEmpty, IsInt, IsMongoId, IsUrl, Max, Min } from 'class-validator';
import { IfSent, IsCalendarDate } from '../../validators.js';

@InputType()
export class WageRuleInput {
	@IsCalendarDate()
	@Field(() => String)
	effectiveFrom: DateString;

	@IsInt()
	@Min(1)
	@Max(1_000_000)
	@Field(() => Int)
	minHourlyWage: number;

	@Min(0)
	@Max(5)
	@Field(() => Float)
	overtimeRate: number;

	@Min(0)
	@Max(5)
	@Field(() => Float)
	nightRate: number;

	@Min(0)
	@Max(5)
	@Field(() => Float)
	holidayRate: number;

	@Min(0)
	@Max(5)
	@Field(() => Float)
	holidayOver8Rate: number;

	@Min(0)
	@Max(1)
	@Field(() => Float)
	lateInterestRate: number;

	@Min(0)
	@Max(1)
	@Field(() => Float)
	probationMinRate: number;

	@IsInt()
	@Min(1)
	@Max(20)
	@Field(() => Int)
	limitationYears: number;

	@ArrayNotEmpty()
	@IsUrl({ protocols: ['https'], require_protocol: true }, { each: true })
	@Field(() => [String])
	ruleSourceUrls: string[];

	@IsCalendarDate()
	@Field(() => String)
	ruleCheckedAt: DateString;
}

@InputType()
export class WageRuleUpdate {
	@IsMongoId()
	@Field(() => String)
	_id: string;

	@IfSent()
	@IsCalendarDate()
	@Field(() => String, { nullable: true })
	effectiveFrom?: DateString;

	@IfSent()
	@IsInt()
	@Min(1)
	@Max(1_000_000)
	@Field(() => Int, { nullable: true })
	minHourlyWage?: number;

	@IfSent()
	@Min(0)
	@Max(5)
	@Field(() => Float, { nullable: true })
	overtimeRate?: number;

	@IfSent()
	@Min(0)
	@Max(5)
	@Field(() => Float, { nullable: true })
	nightRate?: number;

	@IfSent()
	@Min(0)
	@Max(5)
	@Field(() => Float, { nullable: true })
	holidayRate?: number;

	@IfSent()
	@Min(0)
	@Max(5)
	@Field(() => Float, { nullable: true })
	holidayOver8Rate?: number;

	@IfSent()
	@Min(0)
	@Max(1)
	@Field(() => Float, { nullable: true })
	lateInterestRate?: number;

	@IfSent()
	@Min(0)
	@Max(1)
	@Field(() => Float, { nullable: true })
	probationMinRate?: number;

	@IfSent()
	@IsInt()
	@Min(1)
	@Max(20)
	@Field(() => Int, { nullable: true })
	limitationYears?: number;

	@IfSent()
	@ArrayNotEmpty()
	@IsUrl({ protocols: ['https'], require_protocol: true }, { each: true })
	@Field(() => [String], { nullable: true })
	ruleSourceUrls?: string[];

	@IfSent()
	@IsCalendarDate()
	@Field(() => String, { nullable: true })
	ruleCheckedAt?: DateString;
}
