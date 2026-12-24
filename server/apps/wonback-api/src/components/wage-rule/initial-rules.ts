import { DEFAULT_WAGE_RULES } from '@wonback/wage-engine';

const LAW = 'https://www.law.go.kr/법령';

/**
 * Saved once, when the collection is empty. After that an admin keeps the rules up to date.
 * `effectiveTo` is dropped by the schema, which does not store it.
 */
export const INITIAL_RULES = DEFAULT_WAGE_RULES.map((rule) => ({
	...rule,
	ruleSourceUrls: [
		'https://www.minimumwage.go.kr/minWage/policy/decisionMain.do',
		`${LAW}/최저임금법`,
		`${LAW}/근로기준법`,
		`${LAW}/근로기준법시행령`,
	],
	ruleCheckedAt: '2026-12-24',
}));
