import { WageCalculationInput } from './calculate-wages.js';
import { addDays, eachDate, weekdayOf } from './date.js';
import { Contract, DateString, WorkLog } from './types.js';
import { DEFAULT_WAGE_RULES } from './wage-rule.js';

/** Builders for the specs of this library. */

/** Monday to Friday, 40 hours, 10,320 won an hour, 5 or more employees. */
export const contractOf = (overrides: Partial<Contract> = {}): Contract => ({
	wageType: 'HOURLY',
	wageAmount: 10_320,
	wageIncludesWeeklyHoliday: false,
	weeklyHours: 40,
	workDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
	payDay: 10,
	startedAt: '2025-01-01',
	workplaceSize: 'FROM_5_TO_29',
	exemptType: 'NONE',
	...overrides,
});

/** `end` may pass 24:00: `'30:00'` is 06:00 on the next day. */
export const shift = (date: DateString, start: string, end: string, overrides: Partial<WorkLog> = {}): WorkLog => {
	const at = (time: string) => {
		const [hours, minutes] = time.split(':').map(Number);
		return new Date(Date.parse(`${date}T00:00:00+09:00`) + (hours * 60 + minutes) * 60_000);
	};
	return {
		workDate: date,
		status: 'WORKED',
		dayType: 'WORKDAY',
		startAt: at(start),
		endAt: at(end),
		breakMinutes: 60,
		...overrides,
	};
};

/** 8-hour days (09:00–18:00) on every agreed working day of the range. */
export const fullDays = (from: DateString, to: DateString, contract: Contract = contractOf()): WorkLog[] =>
	eachDate({ from, to })
		.filter((date) => contract.workDays.includes(weekdayOf(date)))
		.map((date) => shift(date, '09:00', '18:00'));

export const inputOf = (overrides: Partial<WageCalculationInput> = {}): WageCalculationInput => {
	const period = overrides.period ?? { from: '2026-08-03', to: '2026-08-09' };
	return {
		contract: contractOf(),
		period,
		workLogs: [],
		payments: [],
		rules: DEFAULT_WAGE_RULES,
		asOf: addDays(period.to, 1),
		...overrides,
	};
};
