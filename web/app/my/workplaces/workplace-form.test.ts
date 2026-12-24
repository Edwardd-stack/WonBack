import { expect, it } from 'vitest';
import { emptyWorkplace, toForm, toInput } from './workplace-form';

const form = {
	...emptyWorkplace,
	workplaceName: ' Sample Factory ',
	workplaceRegion: 'DAEJEON',
	workplaceIndustry: 'MANUFACTURING',
	wageAmount: '11000',
	startedAt: '2026-01-05',
} as const;

it('sends numbers, and null for what the worker does not know', () => {
	expect(toInput({ ...form, payMonth: 'unknown', weeklyHolidayDay: 'unknown', weeklyHours: '37.5' })).toMatchObject({
		workplaceName: 'Sample Factory',
		wageAmount: 11_000,
		weeklyHours: 37.5,
		payMonthOffset: null,
		weeklyHolidayDay: null,
		contractMonths: null,
		probationMonths: 0,
		wageIncludesWeeklyHoliday: null,
		employerPhone: null,
		endedAt: null,
	});
});

it('gives the same values back after they were saved', () => {
	const input = toInput({ ...form, wageAllowances: [{ name: 'Meals', amount: '100000', isOrdinary: true }] });
	const saved = { _id: '1', ...input } as Parameters<typeof toForm>[0];
	expect(toInput(toForm(saved))).toEqual(input);
});
