import { addDays, addMonths, addYears, dayOfMonth, daysBetween, monthOf } from './date.js';
import { toWon } from './money.js';
import { Contract, DateString, MonthString } from './types.js';

/** Everything is settled within 14 days after the employment ends (근로기준법 제36조). */
const SETTLEMENT_DAYS = 14;
/** Late interest also applies to people who still work there from this date (근로기준법 제37조). */
const IN_SERVICE_INTEREST_FROM: DateString = '2025-10-23';

export interface Deadline {
	/** Last day to pay on time. */
	dueAt: DateString;
	/** First day with late interest, or null when none applies yet. */
	interestFrom: DateString | null;
	/** Last day of the reference period (3 years by default). */
	expireAt: DateString;
}

export const getSettlementDate = (endedAt: DateString): DateString => addDays(endedAt, SETTLEMENT_DAYS);

export const getPayday = (
	month: MonthString,
	{ payDay, payMonthOffset = 1 }: Pick<Contract, 'payDay' | 'payMonthOffset'>,
): DateString => dayOfMonth(monthOf(addMonths(`${month}-01`, payMonthOffset)), payDay);

export const getWageDeadline = (month: MonthString, contract: Contract, limitationYears: number): Deadline => {
	const payday = getPayday(month, contract);
	const expireAt = addYears(payday, limitationYears);
	const settlement = contract.endedAt ? getSettlementDate(contract.endedAt) : null;

	if (contract.endedAt && settlement && payday > contract.endedAt) {
		return { dueAt: settlement, interestFrom: addDays(settlement, 1), expireAt };
	}
	const interestFrom = payday >= IN_SERVICE_INTEREST_FROM ? payday : settlement;
	return { dueAt: payday, interestFrom: interestFrom && addDays(interestFrom, 1), expireAt };
};

export const getSeveranceDeadline = (endedAt: DateString, limitationYears: number): Deadline => {
	const dueAt = getSettlementDate(endedAt);
	return { dueAt, interestFrom: addDays(dueAt, 1), expireAt: addYears(endedAt, limitationYears) };
};

/** Estimated late interest up to and including `asOf`. A court may apply another rate. */
export const calculateLateInterest = (
	amount: number,
	interestFrom: DateString | null,
	asOf: DateString,
	yearlyRate: number,
): number => {
	if (interestFrom === null || amount <= 0 || asOf < interestFrom) return 0;
	return toWon((amount * yearlyRate * (daysBetween(interestFrom, asOf) + 1)) / 365);
};
