import type { GetWageRulesQuery, WageRuleInput } from '@/gql/graphql';

export type Rule = GetWageRulesQuery['getWageRules'][number];

/** Shares are typed as percent: 0.5 is shown as 50. */
export const PERCENTS = [
	'overtimeRate',
	'nightRate',
	'holidayRate',
	'holidayOver8Rate',
	'lateInterestRate',
	'probationMinRate',
] as const;

export type RuleForm = Record<keyof WageRuleInput, string>;

const toPercent = (rate: number) => String(Number((rate * 100).toFixed(4)));

/** A new rule starts with the values of the last one, but its day and its sources are checked anew. */
export const toRuleForm = (rule: Rule, isNew: boolean, today: string): RuleForm => ({
	effectiveFrom: isNew ? '' : rule.effectiveFrom,
	minHourlyWage: isNew ? '' : String(rule.minHourlyWage),
	overtimeRate: toPercent(rule.overtimeRate),
	nightRate: toPercent(rule.nightRate),
	holidayRate: toPercent(rule.holidayRate),
	holidayOver8Rate: toPercent(rule.holidayOver8Rate),
	lateInterestRate: toPercent(rule.lateInterestRate),
	probationMinRate: toPercent(rule.probationMinRate),
	limitationYears: String(rule.limitationYears),
	ruleSourceUrls: rule.ruleSourceUrls.map((url) => decodeURI(url)).join('\n'),
	ruleCheckedAt: isNew ? today : rule.ruleCheckedAt,
});

const toRate = (percent: string) => Number((Number(percent) / 100).toFixed(6));

export const toRuleInput = (form: RuleForm): WageRuleInput => ({
	effectiveFrom: form.effectiveFrom,
	minHourlyWage: Number(form.minHourlyWage),
	overtimeRate: toRate(form.overtimeRate),
	nightRate: toRate(form.nightRate),
	holidayRate: toRate(form.holidayRate),
	holidayOver8Rate: toRate(form.holidayOver8Rate),
	lateInterestRate: toRate(form.lateInterestRate),
	probationMinRate: toRate(form.probationMinRate),
	limitationYears: Number(form.limitationYears),
	ruleSourceUrls: form.ruleSourceUrls
		.split('\n')
		.map((url) => url.trim())
		.filter(Boolean)
		.map((url) => encodeURI(decodeURI(url))),
	ruleCheckedAt: form.ruleCheckedAt,
});
