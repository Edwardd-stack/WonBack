import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import type { DateString, MonthString, WageType } from '@wonback/wage-engine';
import { IsEnum, IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';
import { MAX_CASE_AMOUNT } from '../../config.js';
import { WageType as WageTypeEnum } from '../../enums/workplace.enum.js';
import { IsCalendarDate, IsMonth } from '../../validators.js';

/** Values on a payslip or a contract. null = not on the document, or not readable. */
@InputType('EvidenceDataInput')
@ObjectType()
export class EvidenceData {
	@IsOptional()
	@IsMonth()
	@Field(() => String, { nullable: true, description: 'Payslip: month of the wage, YYYY-MM' })
	month?: MonthString | null;

	@IsOptional()
	@IsInt()
	@Min(0)
	@Max(MAX_CASE_AMOUNT)
	@Field(() => Int, { nullable: true, description: 'Payslip: total before tax and deductions, won' })
	grossAmount?: number | null;

	@IsOptional()
	@IsInt()
	@Min(0)
	@Max(MAX_CASE_AMOUNT)
	@Field(() => Int, { nullable: true, description: 'Payslip: amount paid out, won' })
	netAmount?: number | null;

	@IsOptional()
	@IsEnum(WageTypeEnum)
	@Field(() => WageTypeEnum, { nullable: true, description: 'Contract' })
	wageType?: WageType | null;

	@IsOptional()
	@IsInt()
	@Min(1)
	@Max(MAX_CASE_AMOUNT)
	@Field(() => Int, { nullable: true, description: 'Contract: won per hour, day or month' })
	wageAmount?: number | null;

	@IsOptional()
	@IsNumber({ maxDecimalPlaces: 2 })
	@Min(1)
	@Max(40)
	@Field(() => Number, { nullable: true, description: 'Contract: agreed hours per week' })
	weeklyHours?: number | null;

	@IsOptional()
	@IsInt()
	@Min(0)
	@Max(480)
	@Field(() => Int, { nullable: true, description: 'Contract: break in a working day, minutes' })
	breakMinutes?: number | null;

	@IsOptional()
	@IsInt()
	@Min(1)
	@Max(31)
	@Field(() => Int, { nullable: true, description: 'Contract: day of the month' })
	payDay?: number | null;

	@IsOptional()
	@IsCalendarDate()
	@Field(() => String, { nullable: true, description: 'Contract: first working day' })
	startedAt?: DateString | null;
}
