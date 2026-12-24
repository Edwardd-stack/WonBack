import { calculateWages, WageCalculationInput, WageItem } from './calculate-wages.js';
import { addMonths, addYears, dayOfMonth, weekEndOf } from './date.js';
import { getWageDeadline } from './deadline.js';
import { LEGAL_BASIS } from './legal-basis.js';
import { getHourlyWage } from './ordinary-wage.js';
import { calculateSeverance, getAverageWagePeriod } from './severance.js';
import { contractOf, fullDays, inputOf, shift } from './testing.js';
import { findWageRule, DEFAULT_WAGE_RULES } from './wage-rule.js';
import { evaluateWeeklyHoliday } from './weekly-holiday.js';
import { classifyWorkTime, countNightMinutes } from './work-time.js';
import { getPayPolicy } from './policy.js';

const run = (overrides: Partial<WageCalculationInput>) => calculateWages(inputOf(overrides)).scenarios[0];
const minutesOf = (items: WageItem[], type: WageItem['type']) =>
	items.filter((item) => item.type === type).reduce((sum, { minutes }) => sum + (minutes ?? 0), 0);
const codes = ({ warnings }: { warnings: { code: string }[] }) => warnings.map(({ code }) => code);

describe('dates', () => {
	it('uses the last day when a month is too short', () => {
		expect(dayOfMonth('2026-02', 31)).toBe('2026-02-28');
		expect(addMonths('2026-05-31', -3)).toBe('2026-02-28');
		expect(addYears('2024-02-29', 3)).toBe('2027-02-28');
	});

	it('ends a week on the paid weekly holiday', () => {
		expect(weekEndOf('2026-08-03', 'SUN')).toBe('2026-08-09');
		expect(weekEndOf('2026-08-09', 'SUN')).toBe('2026-08-09');
		expect(weekEndOf('2026-08-06', 'WED')).toBe('2026-08-12');
	});
});

describe('midnight', () => {
	it.each([
		['22:00', '30:00', 480],
		['21:00', '22:00', 0],
		['21:59', '22:01', 1],
		['00:00', '09:00', 360],
		['02:00', '06:00', 240],
		['20:00', '44:00', 480],
	])('%s–%s has %i night minutes', (start, end, expected) => {
		const { startAt, endAt } = shift('2026-08-03', start, end);
		expect(countNightMinutes(startAt!, endAt!)).toBe(expected);
	});

	it('keeps a night shift on the day it started, also across a month', () => {
		const logs = [shift('2026-08-31', '22:00', '30:00')];
		const { items, assumptions } = run({ period: { from: '2026-08-31', to: '2026-09-06' }, workLogs: logs });
		expect(items.map(({ month }) => month)).toEqual(['2026-08', '2026-08']);
		// 8 hours in the night with a 1-hour break: no more night hours than worked hours.
		expect(minutesOf(items, 'NIGHT')).toBe(420);
		expect(assumptions).toContain('BREAK_TAKEN_IN_DAYTIME');
	});
});

describe('weeks and months', () => {
	it('counts the days before the period toward the weekly limit, but does not pay them again', () => {
		// The week of 27 July: 40 hours by Friday, and 1 August is the Saturday.
		const week = fullDays('2026-07-27', '2026-07-31');
		const saturday = shift('2026-08-01', '09:00', '15:00', { dayType: 'OFF_DAY', breakMinutes: 0 });
		const { items, months } = run({ period: { from: '2026-08-01', to: '2026-08-02' }, workLogs: [...week, saturday] });
		expect(minutesOf(items, 'BASE_WAGE')).toBe(0);
		expect(minutesOf(items, 'OVERTIME')).toBe(360);
		expect(minutesOf(items, 'WEEKLY_HOLIDAY')).toBe(480);
		expect(months.map(({ month }) => month)).toEqual(['2026-08']);
	});

	it('uses the minimum wage of each year', () => {
		const contract = contractOf({ wageAmount: 10_030 });
		const logs = fullDays('2025-12-29', '2026-01-02', contract);
		const { items } = run({ contract, period: { from: '2025-12-29', to: '2026-01-04' }, workLogs: logs });
		const shortfall = items.filter(({ type }) => type === 'MIN_WAGE_SHORTFALL');
		expect(shortfall).toMatchObject([{ month: '2026-01', minutes: 960, hourlyRate: 290 }]);
	});

	it('fails when no rule covers a date', () => {
		expect(() => findWageRule(DEFAULT_WAGE_RULES, '2022-12-31')).toThrow('No wage rule');
	});
});

describe('workplace size', () => {
	it('applies premiums from the day the workplace reached 5 people', () => {
		const contract = contractOf({
			workplaceSizeHistory: [{ from: '2025-01-01', to: '2026-08-04', size: 'UNDER_5' }],
		});
		const logs = ['2026-08-04', '2026-08-05'].map((date) => shift(date, '09:00', '20:00'));
		const { items } = run({ contract, workLogs: logs });
		const overtime = items.filter(({ type }) => type === 'OVERTIME');
		expect(overtime).toMatchObject([
			{ multiplier: 1, basis: ['SMALL_WORKPLACE'] },
			{ multiplier: 1.5, basis: ['OVERTIME'] },
		]);
	});

	it('gives both results when the size is unknown', () => {
		const contract = contractOf({ workplaceSize: 'UNKNOWN' });
		const { scenarios } = calculateWages(inputOf({ contract, workLogs: [shift('2026-08-03', '09:00', '23:00')] }));
		expect(scenarios.map(({ assumedSize, totals }) => [assumedSize, totals.due])).toEqual([
			['UNDER_5', 134_160],
			['FROM_5_TO_29', 165_120],
		]);
	});

	it('notices an unknown size between two known periods', () => {
		const contract = contractOf({
			workplaceSize: 'UNKNOWN',
			workplaceSizeHistory: [
				{ from: '2025-01-01', to: '2026-08-04', size: 'UNDER_5' },
				{ from: '2026-08-07', to: '2026-12-31', size: 'FROM_5_TO_29' },
			],
		});
		expect(calculateWages(inputOf({ contract })).scenarios).toHaveLength(2);
	});

	it('notices an unknown size in the middle of the period', () => {
		const contract = contractOf({
			workplaceSizeHistory: [{ from: '2026-08-05', to: '2026-08-06', size: 'UNKNOWN' }],
		});
		expect(calculateWages(inputOf({ contract })).scenarios).toHaveLength(2);
	});
});

describe('part-time and exempt work', () => {
	it('counts every hour over the agreed time as overtime for part-time work', () => {
		const contract = contractOf({ workDays: ['MON', 'WED', 'FRI'], weeklyHours: 15 });
		const { items } = run({ contract, workLogs: [shift('2026-08-03', '09:00', '16:00', { breakMinutes: 0 })] });
		expect(minutesOf(items, 'BASE_WAGE')).toBe(300);
		expect(minutesOf(items, 'OVERTIME')).toBe(120);
	});

	it('pays farm work without premiums and keeps the night premium apart', () => {
		const contract = contractOf({ exemptType: 'AGRI_LIVESTOCK_FISHERY' });
		const logs = [...fullDays('2026-08-03', '2026-08-06'), shift('2026-08-07', '09:00', '23:00')];
		const result = run({ contract, workLogs: logs });
		expect(result.totals).toMatchObject({ due: 45 * 10_320, needsReview: 5_160 });
		expect(minutesOf(result.items, 'WEEKLY_HOLIDAY')).toBe(0);
		expect(codes(result)).toContain('NIGHT_PREMIUM_NEEDS_REVIEW');
	});

	it('needs an overtime clause for extra pay on an exempt monthly salary', () => {
		const contract = contractOf({ exemptType: 'AGRI_LIVESTOCK_FISHERY', wageType: 'MONTHLY', wageAmount: 2_400_000 });
		const workLogs = [shift('2026-08-03', '09:00', '20:00')];
		const without = run({ contract, workLogs });
		expect(minutesOf(without.items, 'OVERTIME')).toBe(0);
		expect(codes(without)).toContain('EXEMPT_OVERTIME_CLAUSE_NEEDED');
		const { items } = run({ contract: { ...contract, overtimeClause: true }, workLogs });
		expect(items.find(({ type }) => type === 'OVERTIME')).toMatchObject({ minutes: 120, multiplier: 1 });
	});
});

describe('paid weekly holiday', () => {
	const week = fullDays('2026-08-03', '2026-08-09');
	const statusOf = (logs = week, overrides = {}) =>
		evaluateWeeklyHoliday(contractOf(overrides), logs, '2026-08-09').status;

	it('needs the employment to last the whole week', () => {
		expect(statusOf(week, { endedAt: '2026-08-08' })).toBe('PARTIAL_WEEK');
		expect(statusOf(week, { endedAt: '2026-08-09' })).toBe('EARNED');
		expect(statusOf(week, { startedAt: '2026-08-04' })).toBe('PARTIAL_WEEK');
	});

	it('is lost by an absence, but not by leave or a public holiday', () => {
		const replaceFriday = (overrides: object) => [...week.slice(0, 4), { ...week[4], ...overrides }];
		expect(statusOf(replaceFriday({ status: 'ABSENT' }))).toBe('ABSENT');
		expect(statusOf(replaceFriday({ status: 'PAID_LEAVE' }))).toBe('EARNED');
		expect(statusOf(replaceFriday({ status: 'ABSENT', dayType: 'PUBLIC_HOLIDAY' }))).toBe('EARNED');
		expect(statusOf(week.map((log) => ({ ...log, status: 'PAID_LEAVE' as const })))).toBe('NOT_WORKED');
	});

	it('asks for a missing record instead of guessing', () => {
		const result = run({ workLogs: week.slice(0, 4) });
		expect(result.warnings).toContainEqual({ code: 'WEEKLY_HOLIDAY_MISSING_LOG', dates: ['2026-08-07'] });
		expect(minutesOf(result.items, 'WEEKLY_HOLIDAY')).toBe(0);
	});
});

describe('public holidays', () => {
	// Monday 17 August 2026 as a public holiday.
	const holiday = shift('2026-08-17', '09:00', '18:00', { dayType: 'PUBLIC_HOLIDAY' });
	const period = { from: '2026-08-17', to: '2026-08-18' };

	it('pays the day itself and the work on it', () => {
		const { items } = run({ period, workLogs: [holiday] });
		expect(items.map(({ type, multiplier }) => [type, multiplier])).toEqual([
			['HOLIDAY', 1.5],
			['PUBLIC_HOLIDAY', 1],
		]);
	});

	it('is an ordinary working day with fewer than 5 people', () => {
		const { items } = run({ period, workLogs: [holiday], contract: contractOf({ workplaceSize: 'UNDER_5' }) });
		expect(items.map(({ type }) => type)).toEqual(['BASE_WAGE']);
	});
});

describe('minimum and ordinary wage', () => {
	const rule = findWageRule(DEFAULT_WAGE_RULES, '2026-08-01');
	const hourly = (overrides: Parameters<typeof contractOf>[0], date = '2026-08-01') =>
		getHourlyWage(contractOf(overrides), rule, date, true);

	it('uses 209 hours for a 40-hour week', () => {
		const monthly = hourly({ wageType: 'MONTHLY', wageAmount: 2_156_880, wageIncludesWeeklyHoliday: true });
		expect(monthly).toEqual({ contract: 10_320, shortfall: 0, ordinary: 10_320, monthlyHours: 209 });
	});

	it('adds fixed allowances', () => {
		const allowances = [{ name: 'Position', amount: 209_000, isOrdinary: true }];
		expect(hourly({ allowances }).ordinary).toBe(11_320);
		expect(hourly({ allowances, wageAmount: 9_500 }).shortfall).toBe(0);
	});

	it('allows the probation reduction only when every condition is known', () => {
		const probation = { wageAmount: 9_288, startedAt: '2026-07-01', probationMonths: 3, contractMonths: 12 };
		expect(hourly({ ...probation, isSimpleLabor: false }).shortfall).toBe(0);
		expect(hourly({ ...probation, isSimpleLabor: null }).shortfall).toBe(1_032);
		expect(hourly({ ...probation, isSimpleLabor: false }, '2026-10-01').shortfall).toBe(1_032);
		expect(hourly({ ...probation, isSimpleLabor: false, contractMonths: 11 }).shortfall).toBe(1_032);
	});
});

describe('monthly salary', () => {
	it('fills the minimum wage gap day by day when probation ends within the month', () => {
		const contract = contractOf({
			wageType: 'MONTHLY',
			wageAmount: 1_941_192, // 90% of 2,156,880
			wageIncludesWeeklyHoliday: true,
			startedAt: '2026-05-17',
			probationMonths: 3,
			contractMonths: 12,
			isSimpleLabor: false,
		});
		const { items } = run({ contract, period: { from: '2026-08-01', to: '2026-08-31' } });
		// Probation ends on 16 August, so the full minimum wage applies to 15 of 31 days.
		expect(items.find(({ type }) => type === 'MIN_WAGE_SHORTFALL')?.amount).toBe(Math.round((215_688 * 15) / 31));
	});

	it('adds only the extra pay on top of the salary', () => {
		const contract = contractOf({ wageType: 'MONTHLY', wageAmount: 2_156_880, wageIncludesWeeklyHoliday: true });
		const period = { from: '2026-08-01', to: '2026-08-31' };
		const { items } = run({ contract, period, workLogs: [shift('2026-08-03', '09:00', '20:00')] });
		expect(items.map(({ type, amount }) => [type, amount])).toEqual([
			['BASE_WAGE', 2_156_880],
			['OVERTIME', 30_960],
		]);
	});
});

describe('severance pay', () => {
	const input = { weeklyHours: 40, recentWages: 9_200_000, dailyOrdinaryWage: 82_560 };

	it('needs a full year', () => {
		expect(calculateSeverance({ ...input, startedAt: '2025-09-01', endedAt: '2026-08-30' })).toBeNull();
		expect(calculateSeverance({ ...input, startedAt: '2025-09-01', endedAt: '2026-08-31' })?.serviceDays).toBe(365);
		expect(
			calculateSeverance({ ...input, weeklyHours: 14, startedAt: '2024-01-01', endedAt: '2026-08-31' }),
		).toBeNull();
	});

	it('uses the average wage when it is higher', () => {
		expect(getAverageWagePeriod('2026-08-31')).toEqual({ from: '2026-06-01', to: '2026-08-31' });
		const result = calculateSeverance({ ...input, startedAt: '2025-09-01', endedAt: '2026-08-31' });
		expect(result).toMatchObject({ averageDailyWage: 100_000, amount: 3_000_000 });
	});

	it('leaves the amount out of the total when departure insurance may cover it', () => {
		const contract = contractOf({
			wageType: 'MONTHLY',
			wageAmount: 2_156_880,
			wageIncludesWeeklyHoliday: null,
			startedAt: '2024-03-01',
			endedAt: '2026-08-31',
			hasDepartureInsurance: true,
		});
		const result = run({ contract, period: { from: '2026-08-01', to: '2026-08-31' }, asOf: '2026-09-20' });
		expect(result.severance).toBeNull();
		expect(result.totals).toMatchObject({ due: 2_156_880, needsReview: 6_202_179 });
		expect(codes(result)).toContain('DEPARTURE_INSURANCE_CHECK_NEEDED');
	});
});

describe('payments, dates and interest', () => {
	const monthly = contractOf({ wageType: 'MONTHLY', wageAmount: 2_200_000, wageIncludesWeeklyHoliday: true });
	const august = { contract: monthly, period: { from: '2026-08-01', to: '2026-08-31' } };

	it('reports no difference when the payment matches', () => {
		const { totals } = run({ ...august, payments: [{ month: '2026-08', amount: 2_200_000 }], asOf: '2026-12-01' });
		expect(totals).toMatchObject({ difference: 0, estimatedInterest: 0 });
	});

	it('does not treat a missing record as an unpaid month', () => {
		const result = run({ ...august, asOf: '2026-12-01' });
		expect(result.months[0]).toMatchObject({ paidAmount: null, difference: null, estimatedInterest: 0 });
		expect(result.totals.difference).toBe(0);
		expect(codes(result)).toContain('PAYMENT_NOT_RECORDED');
	});

	it('counts interest from the day after payday', () => {
		const payments = [{ month: '2026-08', amount: 1_200_000 }];
		expect(run({ ...august, payments, asOf: '2026-09-10' }).totals.estimatedInterest).toBe(0);
		expect(run({ ...august, payments, asOf: '2026-09-11' }).totals.estimatedInterest).toBe(548);
	});

	it('uses the 14-day limit when the job ended before payday', () => {
		const ended = getWageDeadline('2026-08', contractOf({ endedAt: '2026-08-31' }), 3);
		expect(ended).toEqual({ dueAt: '2026-09-14', interestFrom: '2026-09-15', expireAt: '2029-09-10' });
	});

	it('has no in-service interest before 23 October 2025', () => {
		expect(getWageDeadline('2025-08', contractOf(), 3).interestFrom).toBeNull();
		expect(getWageDeadline('2025-08', contractOf({ endedAt: '2026-08-31' }), 3).interestFrom).toBe('2026-09-15');
	});

	it('marks a month as expired only after the last day', () => {
		const expiry = (asOf: string) => run({ ...august, asOf }).months[0].isExpired;
		expect([expiry('2029-09-10'), expiry('2029-09-11')]).toEqual([false, true]);
	});

	it('prorates a month in which the job started', () => {
		const contract = { ...monthly, startedAt: '2026-08-17' };
		const { items, assumptions } = run({ ...august, contract });
		expect(items[0].amount).toBe(Math.round((2_200_000 * 15) / 31));
		expect(assumptions).toContain('PRORATED_BY_CALENDAR_DAYS');
	});
});

describe('invalid input', () => {
	const policy = () => getPayPolicy('FROM_5_TO_29', contractOf());
	const classify = (...logs: ReturnType<typeof shift>[]) => classifyWorkTime(logs, contractOf(), policy);

	it('rejects impossible shifts', () => {
		expect(() => classify(shift('2026-08-03', '18:00', '09:00'))).toThrow('shift length');
		expect(() => classify(shift('2026-08-03', '09:00', '10:00'))).toThrow('break');
		expect(() => classify(shift('2026-08-03', '09:00', '18:00'), shift('2026-08-03', '17:00', '20:00'))).toThrow(
			'Overlapping',
		);
		expect(() => classify({ ...shift('2026-08-03', '09:00', '18:00'), workDate: '2026-08-04' })).toThrow(
			'does not start',
		);
	});

	it('skips a shift that is still open', () => {
		const result = run({ workLogs: [shift('2026-08-03', '09:00', '18:00', { endAt: null })] });
		expect(result.items).toEqual([]);
		expect(codes(result)).toContain('OPEN_SHIFT');
	});

	it('rejects an impossible contract', () => {
		expect(() => run({ contract: contractOf({ workDays: [] }) })).toThrow('workDays');
		expect(() => run({ contract: contractOf({ weeklyHours: 52 }) })).toThrow('weeklyHours');
	});
});

it('gives the same result for the same input, with a source for every amount', () => {
	const input = inputOf({ workLogs: [...fullDays('2026-08-03', '2026-08-06'), shift('2026-08-07', '09:00', '23:00')] });
	const first = calculateWages(input);
	expect(calculateWages(structuredClone(input))).toEqual(first);
	for (const { basis } of first.scenarios[0].items) {
		expect(basis.length).toBeGreaterThan(0);
		basis.forEach((code) => expect(LEGAL_BASIS[code].url).toMatch(/^https:\/\/www\.law\.go\.kr\//));
	}
});
