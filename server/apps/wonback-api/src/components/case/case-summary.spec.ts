import { countMonths, toAmountRange } from './case-summary.js';

it.each([
	[0, 'UNDER_1M'],
	[999_999, 'UNDER_1M'],
	[1_000_000, 'FROM_1M_TO_3M'],
	[3_000_000, 'FROM_3M_TO_5M'],
	[9_999_999, 'FROM_5M_TO_10M'],
	[10_000_000, 'OVER_10M'],
])('puts %i won into %s', (amount, range) => {
	expect(toAmountRange(amount)).toBe(range);
});

it.each([
	['2026-03-01', '2026-03-31', 1],
	['2026-03-31', '2026-04-01', 2],
	['2025-11-15', '2026-02-14', 4],
])('counts the months from %s to %s', (start, end, months) => {
	expect(countMonths(start, end)).toBe(months);
});
