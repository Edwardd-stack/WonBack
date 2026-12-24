import { isWithin } from './date.js';
import { DateString, WageRule } from './types.js';

const COMMON_RATES = {
	overtimeRate: 0.5,
	nightRate: 0.5,
	holidayRate: 0.5,
	holidayOver8Rate: 1,
	lateInterestRate: 0.2,
	probationMinRate: 0.9,
	limitationYears: 3,
};

/**
 * Initial data for the `wageRules` collection, checked on 2026-12-24.
 * Source: 최저임금위원회 https://www.minimumwage.go.kr/minWage/policy/decisionMain.do
 */
export const DEFAULT_WAGE_RULES: WageRule[] = [
	{ ...COMMON_RATES, effectiveFrom: '2023-01-01', effectiveTo: '2023-12-31', minHourlyWage: 9_620 },
	{ ...COMMON_RATES, effectiveFrom: '2024-01-01', effectiveTo: '2024-12-31', minHourlyWage: 9_860 },
	{ ...COMMON_RATES, effectiveFrom: '2025-01-01', effectiveTo: '2025-12-31', minHourlyWage: 10_030 },
	{ ...COMMON_RATES, effectiveFrom: '2026-01-01', effectiveTo: '2026-12-31', minHourlyWage: 10_320 },
	{ ...COMMON_RATES, effectiveFrom: '2027-01-01', effectiveTo: null, minHourlyWage: 10_700 },
];

export const findWageRule = (rules: WageRule[], date: DateString): WageRule => {
	const rule = rules.find(({ effectiveFrom: from, effectiveTo: to }) => isWithin(date, { from, to }));
	if (!rule) throw new RangeError(`No wage rule for ${date}`);
	return rule;
};
