import { isWithin } from './date.js';
import { Contract, DateString, ExemptType, KnownWorkplaceSize, WorkplaceSize } from './types.js';

/** Contracts under 15 hours a week have no paid holidays (근로기준법 제18조③). */
export const MIN_WEEKLY_HOURS = 15;

/** Which rules apply to a workplace. See the table in the design document, section 10.1. */
export interface PayPolicy {
	/** Working-hour rules do not apply (제63조). */
	isExempt: boolean;
	overtimePremium: boolean;
	holidayPremium: boolean;
	/** REVIEW = the sources disagree, so the amount is shown apart from the total. */
	nightPremium: 'APPLY' | 'REVIEW' | 'NONE';
	weeklyHoliday: boolean;
	publicHoliday: boolean;
}

const nightPremiumFor = (hasFiveOrMore: boolean, exemptType: ExemptType): PayPolicy['nightPremium'] => {
	if (!hasFiveOrMore) return 'NONE';
	return exemptType === 'AGRI_LIVESTOCK_FISHERY' || exemptType === 'MANAGER' ? 'REVIEW' : 'APPLY';
};

export const getPayPolicy = (
	size: KnownWorkplaceSize,
	{ exemptType, weeklyHours }: Pick<Contract, 'exemptType' | 'weeklyHours'>,
): PayPolicy => {
	const hasFiveOrMore = size !== 'UNDER_5';
	const isExempt = exemptType !== 'NONE' && exemptType !== 'UNKNOWN';
	const hasPaidHolidays = !isExempt && weeklyHours >= MIN_WEEKLY_HOURS;
	return {
		isExempt,
		overtimePremium: hasFiveOrMore && !isExempt,
		holidayPremium: hasFiveOrMore && hasPaidHolidays,
		nightPremium: nightPremiumFor(hasFiveOrMore, exemptType),
		weeklyHoliday: hasPaidHolidays,
		publicHoliday: hasFiveOrMore && hasPaidHolidays,
	};
};

export const getWorkplaceSize = (contract: Contract, date: DateString): WorkplaceSize =>
	contract.workplaceSizeHistory?.find((entry) => isWithin(date, entry))?.size ?? contract.workplaceSize;
