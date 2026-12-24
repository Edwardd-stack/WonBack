import { calculateWages } from './calculate-wages.js';
import { addDays, dayOfMonth, eachDate, isWithin } from './date.js';
import { getMonthLogRange, summarizeMonth } from './summarize-month.js';
import { contractOf, fullDays, inputOf, shift } from './testing.js';
import { WorkLog } from './types.js';

const contract = contractOf();

/** Passes only the logs that the API would load. */
const summarize = (logs: WorkLog[], month: string, overrides = {}) =>
	summarizeMonth(
		{ ...contract, ...overrides },
		logs.filter(({ workDate }) => isWithin(workDate, getMonthLogRange(month))),
		month,
	);

describe('summarizeMonth', () => {
	it('adds up a normal month', () => {
		// March 2026 has 22 weekdays.
		const { days, ...summary } = summarize(fullDays('2026-03-01', '2026-03-31'), '2026-03');
		expect(days).toHaveLength(22);
		expect(days[0]).toEqual({
			date: '2026-03-02',
			regularMinutes: 480,
			overtimeMinutes: 0,
			holidayMinutes: 0,
			nightMinutes: 0,
		});
		expect(summary).toEqual({
			month: '2026-03',
			workedMinutes: 22 * 480,
			regularMinutes: 22 * 480,
			overtimeMinutes: 0,
			holidayMinutes: 0,
			nightMinutes: 0,
			workedDays: 22,
			absentDays: 0,
			paidLeaveDays: 0,
			employerClosedDays: 0,
			openShifts: 0,
			needsWorkplaceSize: false,
		});
	});

	it.each([
		['2026-02', '2026-02-28'],
		['2028-02', '2028-02-29'],
		['2026-12', '2026-12-31'],
	])('ends %s on %s', (month, last) => {
		expect(getMonthLogRange(month).to).toBe(last);
	});

	it('counts a night shift over the month end once, in the month it starts', () => {
		const logs = [shift('2026-03-31', '22:00', '30:00', { breakMinutes: 0 })];
		expect(summarize(logs, '2026-03')).toMatchObject({ workedMinutes: 480, nightMinutes: 480, workedDays: 1 });
		expect(summarize(logs, '2026-04')).toMatchObject({ workedMinutes: 0, nightMinutes: 0, workedDays: 0 });
	});

	it('uses the days before the 1st for the weekly limit', () => {
		// Monday 30 March to Saturday 4 April: Saturday is over 40 hours.
		const logs = [...fullDays('2026-03-30', '2026-04-03'), shift('2026-04-04', '09:00', '18:00')];
		expect(summarize(logs, '2026-04')).toMatchObject({ regularMinutes: 3 * 480, overtimeMinutes: 480 });
		expect(summarize(logs, '2026-03')).toMatchObject({ regularMinutes: 2 * 480, overtimeMinutes: 0 });
	});

	it('counts days without work and leaves open shifts out of the hours', () => {
		const day = (workDate: string, status: WorkLog['status']): WorkLog => ({
			workDate,
			status,
			dayType: 'WORKDAY',
			breakMinutes: 0,
		});
		const logs = [
			day('2026-03-02', 'ABSENT'),
			day('2026-03-03', 'PAID_LEAVE'),
			day('2026-03-04', 'EMPLOYER_CLOSED'),
			shift('2026-03-05', '09:00', '18:00', { endAt: null }),
			day('2026-02-27', 'ABSENT'),
		];
		expect(summarize(logs, '2026-03')).toMatchObject({
			workedMinutes: 0,
			workedDays: 0,
			absentDays: 1,
			paidLeaveDays: 1,
			employerClosedDays: 1,
			openShifts: 1,
		});
	});

	it('says when an unknown number of employees changes the split', () => {
		const holiday = [shift('2026-03-02', '09:00', '18:00', { dayType: 'PUBLIC_HOLIDAY' })];
		const unknown = { workplaceSize: 'UNKNOWN' };
		expect(summarize(holiday, '2026-03', unknown)).toMatchObject({ regularMinutes: 480, needsWorkplaceSize: true });
		expect(summarize(holiday, '2026-03')).toMatchObject({ holidayMinutes: 480, needsWorkplaceSize: false });
		expect(summarize(fullDays('2026-03-02', '2026-03-06'), '2026-03', unknown).needsWorkplaceSize).toBe(false);
	});

	it('gives the same hours as the wage calculation, month by month, for many random schedules', () => {
		let seed = 11;
		const random = (max: number) => (seed = (seed * 48271) % 2147483647) % max;
		const dayTypes = ['WORKDAY', 'WORKDAY', 'OFF_DAY', 'WEEKLY_HOLIDAY', 'PUBLIC_HOLIDAY'] as const;

		for (let run = 0; run < 60; run++) {
			const start = addDays('2026-01-01', random(300));
			const logs = eachDate({ from: start, to: addDays(start, 75) })
				.flatMap((date) => {
					if (random(4) === 0) return [];
					const from = random(20);
					const hours = 1 + random(24 - from + 6);
					const dayType = dayTypes[random(dayTypes.length)];
					// The next day starts at 06:00 at the earliest, so shifts never overlap.
					return [shift(date, `${from + 6}:00`, `${Math.min(from + 6 + hours, 30)}:00`, { breakMinutes: 0, dayType })];
				})
				.filter(({ startAt, workDate }) => startAt! < new Date(`${addDays(workDate, 1)}T00:00:00+09:00`));
			const month = addDays(start, 35).slice(0, 7);
			const summary = summarize(logs, month);

			const period = { from: `${month}-01`, to: dayOfMonth(month, 31) };
			const [{ items }] = calculateWages(inputOf({ contract, period, workLogs: logs })).scenarios;
			const minutesOf = (type: string) =>
				items.filter((item) => item.type === type).reduce((sum, item) => sum + (item.minutes ?? 0), 0);
			expect(summary).toMatchObject({
				regularMinutes: minutesOf('BASE_WAGE'),
				overtimeMinutes: minutesOf('OVERTIME'),
				holidayMinutes: minutesOf('HOLIDAY'),
				nightMinutes: minutesOf('NIGHT'),
			});
		}
	});
});
