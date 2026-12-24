import { addDays, addMonths } from './date.js';
import { Contract, DateString, WageRule } from './types.js';
import { MIN_WEEKLY_HOURS } from './policy.js';

export const MAX_WEEKLY_HOURS = 40;
export const MAX_DAILY_HOURS = 8;
const WEEKS_PER_MONTH = 365 / 7 / 12;

/** Agreed hours per working day, 8 at most. The hours are assumed to be spread evenly. */
export const getDailyHours = ({ weeklyHours, workDays }: Contract): number =>
	Math.min(MAX_DAILY_HOURS, weeklyHours / workDays.length);

/** 대법원 2022다291153: weekly hours ÷ working days, and never less than 5 days. */
export const getWeeklyHolidayHours = ({ weeklyHours, workDays }: Contract): number =>
	weeklyHours < MIN_WEEKLY_HOURS ? 0 : Math.min(weeklyHours, MAX_WEEKLY_HOURS) / Math.max(workDays.length, 5);

/** Hours that a monthly salary covers: 209 for a 40-hour week with a paid weekly holiday. */
export const getMonthlyHours = (contract: Contract, hasPaidWeeklyHoliday: boolean): number => {
	const includesHoliday =
		hasPaidWeeklyHoliday && !(contract.wageType === 'MONTHLY' && contract.wageIncludesWeeklyHoliday === false);
	const holidayHours = includesHoliday
		? (Math.min(contract.weeklyHours, MAX_WEEKLY_HOURS) / MAX_WEEKLY_HOURS) * MAX_DAILY_HOURS
		: 0;
	return Math.round((contract.weeklyHours + holidayHours) * WEEKS_PER_MONTH);
};

export type ProbationCheck = 'NOT_IN_PROBATION' | 'REDUCED' | 'NEEDS_INFO';

/** 최저임금법 제5조②: first 3 months of a contract of a year or more, and not simple labour. */
export const checkProbation = (contract: Contract, date: DateString): ProbationCheck => {
	const months = Math.min(contract.probationMonths ?? 0, 3);
	if (months <= 0 || date > addDays(addMonths(contract.startedAt, months), -1)) return 'NOT_IN_PROBATION';
	if (contract.isSimpleLabor === true) return 'NOT_IN_PROBATION';
	if (contract.contractMonths != null && contract.contractMonths < 12) return 'NOT_IN_PROBATION';
	return contract.isSimpleLabor === false && contract.contractMonths != null ? 'REDUCED' : 'NEEDS_INFO';
};

export interface HourlyWage {
	/** Agreed pay for one hour, without allowances. */
	contract: number;
	/** What is missing to reach the minimum wage, 0 when nothing is. */
	shortfall: number;
	/** Base for premiums and paid holidays (통상임금), never below the minimum wage. */
	ordinary: number;
	monthlyHours: number;
}

export const getHourlyWage = (
	contract: Contract,
	rule: WageRule,
	date: DateString,
	hasPaidWeeklyHoliday: boolean,
): HourlyWage => {
	const monthlyHours = getMonthlyHours(contract, hasPaidWeeklyHoliday);
	const divisor = { HOURLY: 1, DAILY: getDailyHours(contract), MONTHLY: monthlyHours }[contract.wageType];
	const contractHourly = contract.wageAmount / divisor;

	const allowances = contract.allowances ?? [];
	const sum = (items: typeof allowances) => items.reduce((total, { amount }) => total + amount, 0);
	const ordinary = contractHourly + sum(allowances.filter(({ isOrdinary }) => isOrdinary)) / monthlyHours;

	const minimum = rule.minHourlyWage * (checkProbation(contract, date) === 'REDUCED' ? rule.probationMinRate : 1);
	// Fixed monthly allowances count toward the minimum wage as well (최저임금법 제6조④).
	const shortfall = Math.max(0, minimum - (contractHourly + sum(allowances) / monthlyHours));

	return { contract: contractHourly, shortfall, ordinary: Math.max(ordinary, minimum), monthlyHours };
};
