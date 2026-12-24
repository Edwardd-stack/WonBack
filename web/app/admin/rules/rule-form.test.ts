import { expect, it } from 'vitest';
import { type Rule, toRuleForm, toRuleInput } from './rule-form';

const RULE: Rule = {
	_id: '1',
	effectiveFrom: '2026-01-01',
	effectiveTo: null,
	minHourlyWage: 10_320,
	overtimeRate: 0.5,
	nightRate: 0.5,
	holidayRate: 0.5,
	holidayOver8Rate: 1,
	lateInterestRate: 0.2,
	probationMinRate: 0.9,
	limitationYears: 3,
	ruleSourceUrls: [encodeURI('https://www.law.go.kr/법령/근로기준법')],
	ruleCheckedAt: '2026-12-14',
	ruleUsedAt: null,
};

it('gives the same rule back after the form', () => {
	expect(RULE).toMatchObject(toRuleInput(toRuleForm(RULE, false, '2026-12-25')));
});

it('starts a new rule without a day and a minimum wage', () => {
	const form = toRuleForm(RULE, true, '2026-12-25');
	expect(form).toMatchObject({ effectiveFrom: '', minHourlyWage: '', overtimeRate: '50', ruleCheckedAt: '2026-12-25' });
});
