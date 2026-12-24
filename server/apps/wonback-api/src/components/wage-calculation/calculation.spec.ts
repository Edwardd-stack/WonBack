import type { MonthlySettlement, WageCalculationInput, WageScenario } from '@wonback/wage-engine';
import { getNextExpireAt, getPaidRanges, hashInput, toCaseResult, withWeekBefore } from './calculation.js';

const settlement = (extra: Partial<MonthlySettlement>): MonthlySettlement => ({
	month: '2026-03',
	dueAmount: 100,
	paidAmount: 100,
	difference: 0,
	estimatedInterest: 0,
	dueAt: '2026-04-10',
	interestFrom: '2026-04-11',
	expireAt: '2029-04-10',
	isExpired: false,
	...extra,
});
const scenario = (months: MonthlySettlement[], severance: MonthlySettlement | null = null): WageScenario => ({
	assumedSize: null,
	items: [],
	months,
	severance,
	totals: {
		due: 0,
		paid: 0,
		difference: [...months, ...(severance ? [severance] : [])].reduce(
			(sum, { difference }) => sum + Math.max(0, difference ?? 0),
			0,
		),
		estimatedInterest: 0,
		needsReview: 0,
	},
	assumptions: [],
	warnings: [],
});

describe('getPaidRanges', () => {
	const period = { from: '2026-03-01', to: '2026-03-31' };

	it('adds the last 3 months of a finished employment', () => {
		expect(getPaidRanges(period, null)).toEqual([period]);
		expect(getPaidRanges(period, '2026-08-31')).toEqual([period, { from: '2026-06-01', to: '2026-08-31' }]);
	});

	it('includes the week that begins in the month before', () => {
		expect(withWeekBefore(period)).toEqual({ from: '2026-02-23', to: '2026-03-31' });
	});
});

describe('toCaseResult', () => {
	const asOf = '2026-07-20';

	it('takes the nearest date that has not passed and sums what has expired', () => {
		const result = toCaseResult(
			[
				scenario(
					[
						settlement({ difference: 30, expireAt: '2026-01-10', isExpired: true }),
						settlement({ difference: 0, expireAt: '2026-02-10' }),
						settlement({ difference: 50, expireAt: '2027-05-10' }),
						settlement({ difference: 20, expireAt: '2027-04-10' }),
					],
					settlement({ difference: 5, expireAt: '2027-03-01' }),
				),
			],
			asOf,
		);
		expect(result).toEqual({ caseCalcAmount: 105, caseExpireAt: '2027-03-01', caseExpiredAmount: 30 });
	});

	it('shows 0 when the pay was correct or higher', () => {
		const result = toCaseResult([scenario([settlement({}), settlement({ difference: -10 })])], asOf);
		expect(result).toEqual({ caseCalcAmount: 0, caseExpireAt: null, caseExpiredAmount: 0 });
	});

	it('shows no amount when no payment was entered', () => {
		const result = toCaseResult([scenario([settlement({ paidAmount: null, difference: null })])], asOf);
		expect(result).toEqual({ caseCalcAmount: null, caseExpireAt: null, caseExpiredAmount: null });
	});

	it('shows the lower of two results, but keeps a date that only one of them has', () => {
		const result = toCaseResult(
			[scenario([settlement({ difference: 70 })]), scenario([settlement({ difference: 0 })])],
			asOf,
		);
		expect(result).toEqual({ caseCalcAmount: 0, caseExpireAt: '2029-04-10', caseExpiredAmount: 0 });
	});

	it('moves on to the next date when the nearest one has passed', () => {
		const scenarios = [
			scenario([
				settlement({ difference: 10, expireAt: '2027-04-10' }),
				settlement({ difference: 10, expireAt: '2027-05-10' }),
			]),
		];
		expect(getNextExpireAt(scenarios, '2027-04-10')).toBe('2027-04-10');
		expect(getNextExpireAt(scenarios, '2027-04-11')).toBe('2027-05-10');
		expect(getNextExpireAt(scenarios, '2027-05-11')).toBeNull();
	});
});

describe('hashInput', () => {
	const input: WageCalculationInput = {
		contract: {
			wageType: 'HOURLY',
			wageAmount: 11_000,
			wageIncludesWeeklyHoliday: null,
			weeklyHours: 40,
			workDays: ['MON'],
			payDay: 10,
			startedAt: '2026-01-05',
			workplaceSize: 'UNDER_5',
			exemptType: 'NONE',
		},
		period: { from: '2026-03-01', to: '2026-03-31' },
		workLogs: [],
		payments: [{ month: '2026-03', amount: 100 }],
		rules: [],
		asOf: '2026-07-20',
	};

	it('is the same for the same input and changes with any part of it', () => {
		const hash = hashInput(input);
		expect(hash).toMatch(/^[0-9a-f]{64}$/);
		expect(hashInput(structuredClone(input))).toBe(hash);
		const changes: Partial<WageCalculationInput>[] = [
			{ contract: { ...input.contract, wageAmount: 11_001 } },
			{ period: { from: '2026-03-01', to: '2026-04-30' } },
			{ payments: [] },
			{ severancePaid: 0 },
			{ asOf: '2026-07-21' },
		];
		const hashes = changes.map((change) => hashInput({ ...input, ...change }));
		expect(new Set([hash, ...hashes]).size).toBe(changes.length + 1);
	});
});
