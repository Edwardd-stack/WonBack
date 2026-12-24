import { createHash } from 'node:crypto';
import {
	addDays,
	type DateRange,
	type DateString,
	ENGINE_VERSION,
	getAverageWagePeriod,
	type WageCalculationInput,
	type WageScenario,
} from '@wonback/wage-engine';
import type { Case } from '../../libs/dto/case/case.js';

/** A week may begin in the month before. */
const DAYS_BEFORE = 6;

/** Days that the engine calculates: the period and, for severance pay, the last 3 months of the employment. */
export const getPaidRanges = (period: DateRange, endedAt?: DateString | null): DateRange[] =>
	endedAt ? [period, getAverageWagePeriod(endedAt)] : [period];

export const withWeekBefore = ({ from, to }: DateRange): DateRange => ({ from: addDays(from, -DAYS_BEFORE), to });

/** The same input always has the same hash. The key order is fixed by the mappers that build the input. */
export const hashInput = (input: WageCalculationInput): string =>
	createHash('sha256')
		.update(JSON.stringify({ engineVersion: ENGINE_VERSION, ...input }))
		.digest('hex');

export type CaseResult = Pick<Case, 'caseCalcAmount' | 'caseExpireAt' | 'caseExpiredAmount'>;

/** The short result that is shown on the case itself. */
export const toCaseResult = (scenarios: WageScenario[]): CaseResult => {
	const settlementsOf = ({ months, severance }: WageScenario) => (severance ? [...months, severance] : months);
	const openOf = (scenario: WageScenario) =>
		settlementsOf(scenario).filter(({ difference }) => difference !== null && difference > 0);

	// Two results: the case shows the lower one, never more than what is certain.
	const lowest = scenarios.reduce((a, b) => (b.totals.difference < a.totals.difference ? b : a));
	const hasPayment = settlementsOf(lowest).some(({ paidAmount }) => paidAmount !== null);
	const expireDates = scenarios
		.flatMap(openOf)
		.filter(({ isExpired }) => !isExpired)
		.map(({ expireAt }) => expireAt)
		.sort();
	return {
		// Without any entered payment a 0 would look like "the pay was correct".
		caseCalcAmount: hasPayment ? lowest.totals.difference : null,
		caseExpireAt: expireDates[0] ?? null,
		caseExpiredAmount: hasPayment
			? openOf(lowest).reduce((sum, { isExpired, difference }) => sum + (isExpired ? (difference ?? 0) : 0), 0)
			: null,
	};
};
