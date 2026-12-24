import { calculateLateInterest, getSeveranceDeadline, getWageDeadline } from './deadline.js';
import { calculateWages, WageCalculationInput, WageItem } from './calculate-wages.js';
import { evaluateWeeklyHoliday } from './weekly-holiday.js';
import { contractOf, fullDays, inputOf, shift } from './testing.js';
import { Contract, Weekday } from './types.js';

/** The 15 worked examples of the design document, section 11. All amounts are for 2026. */

const MONDAY = '2026-08-03';
const SATURDAY = '2026-08-08';
const SUNDAY = '2026-08-09';

const calculate = (overrides: Partial<WageCalculationInput>) => calculateWages(inputOf(overrides)).scenarios[0];
const amounts = (items: WageItem[]) => items.map(({ type, minutes, amount }) => [type, minutes, amount]);

describe('examples 1–4: overtime, night and holiday work', () => {
	const longDay = [shift(MONDAY, '09:00', '23:00')];
	const holidayWork = [shift(SUNDAY, '09:00', '20:00', { dayType: 'WEEKLY_HOLIDAY' })];
	const small = contractOf({ workplaceSize: 'UNDER_5' });

	it('1. 13 hours with 5 overtime and 1 night hour', () => {
		const { items, totals } = calculate({ workLogs: longDay });
		expect(amounts(items)).toEqual([
			['BASE_WAGE', 480, 82_560],
			['OVERTIME', 300, 77_400],
			['NIGHT', 60, 5_160],
		]);
		expect(totals.due).toBe(165_120);
	});

	it('2. the same day in a workplace with fewer than 5 people', () => {
		expect(calculate({ workLogs: longDay, contract: small }).totals.due).toBe(134_160);
	});

	it('3. 10 hours on a holiday', () => {
		const { items, totals } = calculate({ workLogs: holidayWork });
		expect(amounts(items)).toEqual([
			['HOLIDAY', 480, 123_840],
			['HOLIDAY', 120, 41_280],
		]);
		expect(totals.due).toBe(165_120);
	});

	it('4. the same holiday in a workplace with fewer than 5 people', () => {
		expect(calculate({ workLogs: holidayWork, contract: small }).totals.due).toBe(103_200);
	});
});

describe('examples 5–8: paid weekly holiday', () => {
	const weeklyHolidayOf = (workDays: Weekday[], weeklyHours: number) => {
		const contract = contractOf({ workDays, weeklyHours });
		const { items, warnings } = calculate({ contract, workLogs: fullDays(MONDAY, SUNDAY, contract) });
		return { item: items.find(({ type }) => type === 'WEEKLY_HOLIDAY'), warnings: warnings.map(({ code }) => code) };
	};

	it('5. 5 days, 40 hours', () => {
		const { item } = weeklyHolidayOf(['MON', 'TUE', 'WED', 'THU', 'FRI'], 40);
		expect(item).toMatchObject({ minutes: 480, amount: 82_560 });
		expect(item).not.toHaveProperty('alternativeAmount');
	});

	it('6. 3 days, 24 hours', () => {
		expect(weeklyHolidayOf(['MON', 'WED', 'FRI'], 24).item).toMatchObject({ minutes: 288, amount: 49_536 });
	});

	it('7. 2 days, 14 hours: not earned', () => {
		const contract = contractOf({ workDays: ['MON', 'TUE'], weeklyHours: 14 });
		expect(weeklyHolidayOf(['MON', 'TUE'], 14).item).toBeUndefined();
		expect(evaluateWeeklyHoliday(contract, fullDays(MONDAY, SUNDAY, contract), SUNDAY).status).toBe('SHORT_HOURS');
	});

	it('8. 6 days, 40 hours: both results and a warning', () => {
		const { item, warnings } = weeklyHolidayOf(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'], 40);
		expect(item).toMatchObject({ amount: 68_800, alternativeAmount: 82_560 });
		expect(warnings).toContain('WEEKLY_HOLIDAY_SIX_DAY_WEEK');
	});
});

it('9. five 9-hour days and 6 hours on Saturday: 11 overtime hours, not 16', () => {
	const weekdays = fullDays(MONDAY, SUNDAY).map(({ workDate }) => shift(workDate, '09:00', '19:00'));
	const saturday = shift(SATURDAY, '09:00', '15:00', { dayType: 'OFF_DAY', breakMinutes: 0 });
	const { items } = calculate({ workLogs: [...weekdays, saturday] });
	expect(items.find(({ type }) => type === 'BASE_WAGE')?.minutes).toBe(40 * 60);
	expect(items.find(({ type }) => type === 'OVERTIME')?.minutes).toBe(11 * 60);
});

it('10. 9,500 won an hour for 160 hours: 131,200 won below the minimum wage', () => {
	const period = { from: '2026-02-02', to: '2026-03-01' };
	const contract = contractOf({ wageAmount: 9_500 });
	const { items } = calculate({ contract, period, workLogs: fullDays(period.from, period.to) });
	expect(items.find(({ type }) => type === 'BASE_WAGE')).toMatchObject({ minutes: 9_600, amount: 1_520_000 });
	expect(items.find(({ type }) => type === 'MIN_WAGE_SHORTFALL')).toMatchObject({ hourlyRate: 820, amount: 131_200 });
});

describe('examples 11–15: severance pay and dates', () => {
	const monthly: Contract = contractOf({
		wageType: 'MONTHLY',
		wageAmount: 2_156_880,
		wageIncludesWeeklyHoliday: true,
		startedAt: '2024-03-01',
		endedAt: '2026-08-31',
	});

	it('11. 914 days on a monthly salary', () => {
		const { severance } = calculate({
			contract: monthly,
			period: { from: '2026-08-01', to: '2026-08-31' },
			asOf: '2026-08-31',
		});
		expect(severance?.dueAmount).toBe(6_202_179);
	});

	it('12. 1,000,000 won, 100 days late', () => {
		expect(calculateLateInterest(1_000_000, '2026-01-01', '2026-04-10', 0.2)).toBe(54_795);
	});

	it('13. payment is due 14 days after the last day', () => {
		expect(getSeveranceDeadline('2026-08-31', 3)).toMatchObject({ dueAt: '2026-09-14', interestFrom: '2026-09-15' });
	});

	it('14. wages of August, paid on 10 September', () => {
		expect(getWageDeadline('2026-08', contractOf(), 3)).toEqual({
			dueAt: '2026-09-10',
			interestFrom: '2026-09-11',
			expireAt: '2029-09-10',
		});
	});

	it('15. severance pay counts from the last day', () => {
		expect(getSeveranceDeadline('2026-08-31', 3).expireAt).toBe('2029-08-31');
	});
});
