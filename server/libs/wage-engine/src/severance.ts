import { addDays, addMonths, addYears, daysBetween } from './date.js';
import { toWon } from './money.js';
import { MIN_WEEKLY_HOURS } from './policy.js';
import { DateRange, DateString } from './types.js';

export interface SeveranceInput {
	startedAt: DateString;
	/** Last day of the employment relationship. */
	endedAt: DateString;
	weeklyHours: number;
	/** Total wages of the last 3 months, see `getAverageWagePeriod`. */
	recentWages: number;
	/** Ordinary wage for one day (1일 통상임금). */
	dailyOrdinaryWage: number;
}

export interface Severance {
	serviceDays: number;
	averageDailyWage: number;
	/** The higher of the average and the ordinary daily wage. */
	appliedDailyWage: number;
	amount: number;
}

/** The 3 months before the day after the last one (근로기준법 제2조①6). */
export const getAverageWagePeriod = (endedAt: DateString): DateRange => ({
	from: addMonths(addDays(endedAt, 1), -3),
	to: endedAt,
});

export const isSeveranceEligible = ({
	startedAt,
	endedAt,
	weeklyHours,
}: Pick<SeveranceInput, 'startedAt' | 'endedAt' | 'weeklyHours'>): boolean =>
	weeklyHours >= MIN_WEEKLY_HOURS && addDays(endedAt, 1) >= addYears(startedAt, 1);

/** Severance pay (퇴직금). 근로자퇴직급여 보장법 제4조, 제8조. Returns null when the conditions are not met. */
export const calculateSeverance = (input: SeveranceInput): Severance | null => {
	if (!isSeveranceEligible(input)) return null;
	const { from, to } = getAverageWagePeriod(input.endedAt);
	const averageDailyWage = input.recentWages / (daysBetween(from, to) + 1);
	const appliedDailyWage = Math.max(averageDailyWage, input.dailyOrdinaryWage);
	const serviceDays = daysBetween(input.startedAt, input.endedAt) + 1;
	return {
		serviceDays,
		averageDailyWage,
		appliedDailyWage,
		amount: toWon((appliedDailyWage * 30 * serviceDays) / 365),
	};
};
