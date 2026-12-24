import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import type { DateString } from '@wonback/wage-engine';
import type { Types } from 'mongoose';

@ObjectType({ description: 'Minimum wage and rates from a given day, with official sources' })
export class WageRule {
	@Field(() => String)
	_id: Types.ObjectId;

	@Field(() => String, { description: 'First day, YYYY-MM-DD' })
	effectiveFrom: DateString;

	@Field(() => String, { nullable: true, description: 'Day before the next rule. null = no later rule' })
	effectiveTo: DateString | null;

	@Field(() => Int, { description: 'Won (최저임금)' })
	minHourlyWage: number;

	@Field(() => Float, { description: 'Premium for extra hours, 0.5 = +50%' })
	overtimeRate: number;

	@Field(() => Float)
	nightRate: number;

	@Field(() => Float, { description: 'Premium for holiday work up to 8 hours' })
	holidayRate: number;

	@Field(() => Float, { description: 'Premium for holiday work after 8 hours' })
	holidayOver8Rate: number;

	@Field(() => Float, { description: 'Late interest per year' })
	lateInterestRate: number;

	@Field(() => Float, { description: 'Lowest share of the minimum wage during probation' })
	probationMinRate: number;

	@Field(() => Int, { description: 'Years until a wage claim expires' })
	limitationYears: number;

	@Field(() => [String])
	ruleSourceUrls: string[];

	@Field(() => String, { description: 'Day on which the sources were last checked' })
	ruleCheckedAt: DateString;

	/** The admin who entered it. null = initial data. */
	memberId: Types.ObjectId | null;

	@Field(() => Date, { nullable: true, description: 'First use in a calculation. From then on the rule cannot change' })
	ruleUsedAt: Date | null;
}
