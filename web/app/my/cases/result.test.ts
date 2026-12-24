import { describe, expect, it } from 'vitest';
import { getVerdict, groupItems, type Scenario, type WageItem } from './result';

const scenario = (difference: number, extra: { needsReview?: number; paidUnknown?: boolean; settled?: number } = {}) =>
	({
		months: [{ difference: extra.paidUnknown ? null : (extra.settled ?? difference) }],
		severance: null,
		totals: { difference, needsReview: extra.needsReview ?? 0 },
	}) as unknown as Scenario;

describe('getVerdict', () => {
	it('names a match and a difference when everything was compared', () => {
		expect(getVerdict([scenario(0)])).toEqual({ verdict: 'same', reasons: [] });
		expect(getVerdict([scenario(66_000)])).toEqual({ verdict: 'different', reasons: [] });
		expect(getVerdict([scenario(0, { settled: -5000 })])).toEqual({ verdict: 'more', reasons: [] });
	});

	it('does not call it a match while a payment is unknown', () => {
		expect(getVerdict([scenario(0, { paidUnknown: true })])).toEqual({ verdict: 'unclear', reasons: ['payment'] });
	});

	it('is unclear when only one of the two workplace sizes gives a difference', () => {
		expect(getVerdict([scenario(0), scenario(66_000)])).toEqual({ verdict: 'unclear', reasons: ['size'] });
		expect(getVerdict([scenario(44_000), scenario(66_000)])).toEqual({ verdict: 'different', reasons: ['size'] });
	});

	it('mentions an amount that needs a review only when nothing else differs', () => {
		expect(getVerdict([scenario(0, { needsReview: 5500 })])).toEqual({ verdict: 'unclear', reasons: ['review'] });
		expect(getVerdict([scenario(66_000, { needsReview: 5500 })]).verdict).toBe('different');
	});
});

it('adds up the months of one kind of pay', () => {
	const item = (month: string, type: string, amount: number, needsReview = false) =>
		({ month, type, amount, minutes: 60, needsReview }) as WageItem;
	const groups = groupItems([
		item('2026-10', 'OVERTIME', 100),
		item('2026-10', 'NIGHT', 10, true),
		item('2026-11', 'OVERTIME', 200),
	]);
	expect(groups.map(({ type, amount, minutes }) => [type, amount, minutes])).toEqual([
		['OVERTIME', 300, 120],
		['NIGHT', 10, 60],
	]);
});
