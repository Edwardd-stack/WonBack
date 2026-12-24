import type { Case, CaseSummary } from '../../libs/dto/case/case.js';
import { CaseAmountRange } from '../../libs/enums/case.enum.js';

const LIMITS: [number, CaseAmountRange][] = [
	[1_000_000, CaseAmountRange.UNDER_1M],
	[3_000_000, CaseAmountRange.FROM_1M_TO_3M],
	[5_000_000, CaseAmountRange.FROM_3M_TO_5M],
	[10_000_000, CaseAmountRange.FROM_5M_TO_10M],
];

export const toAmountRange = (amount: number): CaseAmountRange =>
	LIMITS.find(([limit]) => amount < limit)?.[1] ?? CaseAmountRange.OVER_10M;

/** Calendar months that the period touches. */
export const countMonths = (start: string, end: string): number => {
	const [from, to] = [start, end].map((date) => Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)));
	return to - from + 1;
};

/** The only fields that are read from the database for a summary. */
export const SUMMARY_FIELDS =
	'caseStatus caseTypes caseRegion caseIndustry caseLanguage caseReportedAmount casePeriodStart casePeriodEnd';

/** Lists every field by hand: a field added to `Case` later cannot appear here by accident. */
export const toCaseSummary = (item: Case): CaseSummary => ({
	_id: item._id,
	caseStatus: item.caseStatus,
	caseTypes: item.caseTypes,
	caseRegion: item.caseRegion,
	caseIndustry: item.caseIndustry,
	caseLanguage: item.caseLanguage,
	caseAmountRange: toAmountRange(item.caseReportedAmount),
	casePeriodMonths: countMonths(item.casePeriodStart, item.casePeriodEnd),
});
