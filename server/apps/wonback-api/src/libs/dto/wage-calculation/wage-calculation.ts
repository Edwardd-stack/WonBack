import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import type {
	AssumptionCode,
	Contract,
	DateRange,
	DateString,
	KnownWorkplaceSize,
	LegalBasisCode,
	MonthString,
	WageItemType,
	WarningCode,
} from '@wonback/wage-engine';
import type { Types } from 'mongoose';
import { WorkplaceSize } from '../../enums/workplace.enum.js';

// Won amounts are Float here: a sum over years can be larger than a 32-bit Int.

@ObjectType({ description: 'Official source of an amount' })
export class LegalSource {
	@Field(() => String)
	title: string;

	@Field(() => String)
	url: string;
}

@ObjectType({ description: 'One line of a calculation, with everything needed to check it by hand' })
export class WageItem {
	@Field(() => String, { description: 'BASE_WAGE, OVERTIME, WEEKLY_HOLIDAY, SEVERANCE, …' })
	type: WageItemType;

	@Field(() => String, { description: 'YYYY-MM' })
	month: MonthString;

	@Field(() => Float, { nullable: true, description: 'null for amounts that do not depend on hours' })
	minutes: number | null;

	@Field(() => Float, { nullable: true })
	hourlyRate: number | null;

	@Field(() => Float, { nullable: true })
	multiplier: number | null;

	@Field(() => Float)
	amount: number;

	@Field(() => Float, { nullable: true, description: 'Result of the other common formula, when it differs' })
	alternativeAmount?: number;

	@Field(() => Boolean, { description: 'Left out of all totals until a professional confirms it' })
	needsReview: boolean;

	/** Shown as `sources`. */
	basis: LegalBasisCode[];
}

@ObjectType()
export class WageSettlement {
	@Field(() => Float)
	dueAmount: number;

	@Field(() => Float, { nullable: true, description: 'null = not entered' })
	paidAmount: number | null;

	@Field(() => Float, { nullable: true, description: 'due − paid. 0 = matches, negative = more was paid' })
	difference: number | null;

	@Field(() => Float, { description: 'Not part of the difference' })
	estimatedInterest: number;

	@Field(() => String, { description: 'Last day to pay on time' })
	dueAt: DateString;

	@Field(() => String, { nullable: true })
	interestFrom: DateString | null;

	@Field(() => String, { description: 'Last day of the limitation period' })
	expireAt: DateString;

	@Field(() => Boolean)
	isExpired: boolean;
}

@ObjectType()
export class MonthlyWageSettlement extends WageSettlement {
	@Field(() => String, { description: 'YYYY-MM' })
	month: MonthString;
}

@ObjectType()
export class WageTotals {
	@Field(() => Float)
	due: number;

	@Field(() => Float)
	paid: number;

	@Field(() => Float, { description: 'Sum of the positive differences, without interest' })
	difference: number;

	@Field(() => Float)
	estimatedInterest: number;

	@Field(() => Float, { description: 'Amounts that wait for a professional, not part of `due`' })
	needsReview: number;
}

@ObjectType()
export class WageWarning {
	@Field(() => String)
	code: WarningCode;

	@Field(() => [String], { description: 'Days or months that it is about, or SEVERANCE' })
	dates: string[];
}

@ObjectType()
export class WageScenario {
	@Field(() => WorkplaceSize, { nullable: true, description: 'Set only when the workplace size is unknown' })
	assumedSize: KnownWorkplaceSize | null;

	@Field(() => [WageItem])
	items: WageItem[];

	@Field(() => [MonthlyWageSettlement])
	months: MonthlyWageSettlement[];

	@Field(() => WageSettlement, { nullable: true })
	severance: WageSettlement | null;

	@Field(() => WageTotals)
	totals: WageTotals;

	@Field(() => [String])
	assumptions: AssumptionCode[];

	@Field(() => [WageWarning])
	warnings: WageWarning[];
}

@ObjectType({ description: 'An estimate, not legal advice. A saved version never changes' })
export class WageCalculation {
	@Field(() => String)
	_id: Types.ObjectId;

	@Field(() => String)
	caseId: Types.ObjectId;

	@Field(() => Int, { description: '1, 2, 3, … within a case' })
	calcVersion: number;

	@Field(() => [String])
	wageRuleIds: Types.ObjectId[];

	@Field(() => String)
	calcEngineVersion: string;

	@Field(() => String, { description: 'Korean day up to which interest and limitation are calculated' })
	calcAsOf: DateString;

	/** The terms and days it was made from. The workplace may be corrected later, this record not. */
	calcContract: Contract;
	calcPeriod: DateRange;

	@Field(() => [WageScenario], { description: 'One result, or two when the workplace size is unknown' })
	calcScenarios: WageScenario[];

	@Field(() => String, { description: 'SHA-256 of everything the calculation was made from' })
	inputHash: string;

	@Field(() => Date)
	createdAt: Date;
}
