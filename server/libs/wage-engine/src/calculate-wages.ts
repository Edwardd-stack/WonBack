import {
	addDays,
	daysBetween,
	daysInMonth,
	eachDate,
	intersect,
	isWithin,
	monthOf,
	weekdayOf,
	weekEndOf,
} from './date.js';
import { calculateLateInterest, Deadline, getSeveranceDeadline, getWageDeadline } from './deadline.js';
import { getLegalBasis, LegalBasisCode, WageItemType } from './legal-basis.js';
import { toWon } from './money.js';
import { checkProbation, getDailyHours, getHourlyWage, HourlyWage } from './ordinary-wage.js';
import { getPayPolicy, getWorkplaceSize, PayPolicy } from './policy.js';
import { calculateSeverance, getAverageWagePeriod, isSeveranceEligible } from './severance.js';
import { Contract, DateRange, DateString, KnownWorkplaceSize, MonthString, WageRule, WorkLog } from './types.js';
import { findWageRule } from './wage-rule.js';
import { evaluateWeeklyHoliday } from './weekly-holiday.js';
import { classifyWorkTime, isClosedShift } from './work-time.js';

/** Raise it when the same input can give another result. It is stored with every calculation. */
export const ENGINE_VERSION = '1.0.0';

export interface WageCalculationInput {
	contract: Contract;
	/** Work days to calculate. */
	period: DateRange;
	/**
	 * Logs of the period, plus the days before it that complete its first week.
	 * For severance pay also the last 3 months of the employment.
	 */
	workLogs: WorkLog[];
	/** What was paid for each month. A month without an entry has no difference, because nothing is known. */
	payments: { month: MonthString; amount: number }[];
	severancePaid?: number | null;
	rules: WageRule[];
	/** Date for late interest and expiry. Passed in so that a calculation can be repeated. */
	asOf: DateString;
}

export type AssumptionCode =
	| 'WORKPLACE_SIZE_ASSUMED'
	| 'EXEMPT_TYPE_ASSUMED_NONE'
	| 'EVEN_DAILY_HOURS'
	| 'CALENDAR_MONTH_PAY_PERIOD'
	| 'PAID_IN_NEXT_MONTH'
	| 'PRORATED_BY_CALENDAR_DAYS'
	| 'WEEKLY_HOLIDAY_INCLUDED_IN_WAGE'
	| 'BREAK_TAKEN_IN_DAYTIME'
	| 'INTEREST_IS_ESTIMATE';

export type WarningCode =
	| 'OPEN_SHIFT'
	| 'WEEKLY_HOLIDAY_MISSING_LOG'
	| 'WEEKLY_HOLIDAY_PARTIAL_WEEK'
	| 'WEEKLY_HOLIDAY_SIX_DAY_WEEK'
	| 'HOLIDAY_IN_HOURLY_WAGE_NOT_CHECKED'
	| 'MONTHLY_ABSENCE_NOT_DEDUCTED'
	| 'SHUTDOWN_PAY_NOT_CALCULATED'
	| 'EXEMPT_OVERTIME_CLAUSE_NEEDED'
	| 'NIGHT_PREMIUM_NEEDS_REVIEW'
	| 'PROBATION_INFO_NEEDED'
	| 'ORDINARY_WAGE_BEFORE_2024_12_19'
	| 'PAYMENT_NOT_RECORDED'
	| 'SEVERANCE_LOGS_INCOMPLETE'
	| 'DEPARTURE_INSURANCE_CHECK_NEEDED';

export interface Warning {
	code: WarningCode;
	/** Days or months that it is about, or `SEVERANCE`. */
	dates: string[];
}

export interface WageItem {
	type: WageItemType;
	month: MonthString;
	/** null for amounts that do not depend on hours. */
	minutes: number | null;
	hourlyRate: number | null;
	multiplier: number | null;
	amount: number;
	/** Result of the other common formula, when it differs. */
	alternativeAmount?: number;
	/** Shown apart and left out of all totals until a professional confirms it. */
	needsReview: boolean;
	basis: LegalBasisCode[];
}

export interface Settlement extends Deadline {
	dueAmount: number;
	/** null = not recorded. */
	paidAmount: number | null;
	/** due − paid. Negative when more was paid, null when the payment is not recorded. */
	difference: number | null;
	estimatedInterest: number;
	isExpired: boolean;
}

export interface MonthlySettlement extends Settlement {
	month: MonthString;
}

export interface WageScenario {
	/** Set only when the size is unknown and both results are given. */
	assumedSize: KnownWorkplaceSize | null;
	items: WageItem[];
	months: MonthlySettlement[];
	severance: Settlement | null;
	totals: {
		due: number;
		paid: number;
		/** Sum of the positive differences, without interest. 0 = the calculation matches. */
		difference: number;
		estimatedInterest: number;
		needsReview: number;
	};
	assumptions: AssumptionCode[];
	warnings: Warning[];
}

export interface WageCalculation {
	engineVersion: string;
	asOf: DateString;
	/** One result, or two when the workplace size is unknown. */
	scenarios: WageScenario[];
}

class Notes {
	private readonly assumptions = new Set<AssumptionCode>();
	private readonly warnings = new Map<WarningCode, Set<string>>();

	assume(code: AssumptionCode): void {
		this.assumptions.add(code);
	}

	warn(code: WarningCode, ...dates: string[]): void {
		const known = this.warnings.get(code) ?? new Set();
		dates.forEach((date) => known.add(date));
		this.warnings.set(code, known);
	}

	toResult(): Pick<WageScenario, 'assumptions' | 'warnings'> {
		return {
			assumptions: [...this.assumptions],
			warnings: [...this.warnings].map(([code, dates]) => ({ code, dates: [...dates].sort() })),
		};
	}
}

type Context = Pick<WageCalculationInput, 'contract' | 'workLogs' | 'rules'> & {
	policyOn: (date: DateString) => PayPolicy;
};

interface HourlyEntry {
	type: WageItemType;
	date: DateString;
	minutes: number;
	rate: number;
	multiplier: number;
	alternativeMinutes?: number;
	needsReview?: boolean;
}

/** Adds up entries of one month that share a rate, so that rounding happens once per item. */
const toItems = (entries: HourlyEntry[], { policyOn, contract }: Context): WageItem[] => {
	const groups = new Map<string, HourlyEntry[]>();
	for (const entry of entries) {
		if (entry.minutes <= 0 || entry.rate <= 0) continue;
		const { type, date, rate, multiplier, needsReview } = entry;
		const key = [monthOf(date), type, rate, multiplier, needsReview].join('|');
		groups.set(key, [...(groups.get(key) ?? []), entry]);
	}
	return [...groups.values()].map((group) => {
		const [{ type, date, rate, multiplier, needsReview = false }] = group;
		const amountOf = (minutes: number) => toWon((minutes / 60) * rate * multiplier);
		const minutes = group.reduce((sum, entry) => sum + entry.minutes, 0);
		const alternative = group.reduce((sum, entry) => sum + (entry.alternativeMinutes ?? entry.minutes), 0);
		const alternativeAmount = amountOf(alternative);
		const amount = amountOf(minutes);
		return {
			type,
			month: monthOf(date),
			minutes,
			hourlyRate: rate,
			multiplier,
			amount,
			...(alternativeAmount !== amount && { alternativeAmount }),
			needsReview,
			basis: getLegalBasis(type, policyOn(date), contract.wageType),
		};
	});
};

/** Salary, fixed allowances and the minimum wage gap of a monthly salary. */
const getFixedItems = (context: Context, period: DateRange, wageOn: WageOn, notes: Notes): WageItem[] => {
	const { contract, policyOn } = context;
	const isMonthly = contract.wageType === 'MONTHLY';
	const allowanceTotal = (contract.allowances ?? []).reduce((sum, { amount }) => sum + amount, 0);
	const months = [...new Set(eachDate(period).map(monthOf))];

	return months.flatMap((month) => {
		const days = daysInMonth(month);
		const first = `${month}-01`;
		const employed = intersect(period, { from: first, to: addDays(first, days - 1) });
		if (!employed) return [];
		const share = (daysBetween(employed.from, employed.to) + 1) / days;
		// Day by day, because a probation period can end within the month.
		const shortfall = eachDate(employed)
			.map(wageOn)
			.reduce((sum, wage) => sum + (wage.shortfall * wage.monthlyHours) / days, 0);
		if (share < 1 && (isMonthly || allowanceTotal > 0)) notes.assume('PRORATED_BY_CALENDAR_DAYS');

		const item = (type: WageItemType, amount: number): WageItem => ({
			type,
			month,
			minutes: null,
			hourlyRate: null,
			multiplier: null,
			amount: toWon(amount),
			needsReview: false,
			basis: getLegalBasis(type, policyOn(employed.from), contract.wageType),
		});
		return [
			...(isMonthly ? [item('BASE_WAGE', contract.wageAmount * share)] : []),
			...(isMonthly ? [item('MIN_WAGE_SHORTFALL', shortfall)] : []),
			item('ALLOWANCE', allowanceTotal * share),
		].filter(({ amount }) => amount > 0);
	});
};

type WageOn = (date: DateString) => HourlyWage;

const getWorkEntries = (context: Context, period: DateRange, wageOn: WageOn, notes: Notes): HourlyEntry[] => {
	const { contract, workLogs, rules, policyOn } = context;
	const isMonthly = contract.wageType === 'MONTHLY';

	return classifyWorkTime(workLogs, contract, policyOn)
		.filter(({ date }) => isWithin(date, period))
		.flatMap((day): HourlyEntry[] => {
			const { date, regularMinutes, overtimeMinutes, holidayMinutes, holidayOver8Minutes, nightMinutes } = day;
			const policy = policyOn(date);
			const rule = findWageRule(rules, date);
			const wage = wageOn(date);
			const entries: HourlyEntry[] = [];

			if (!isMonthly) {
				entries.push(
					{ type: 'BASE_WAGE', date, minutes: regularMinutes, rate: wage.contract, multiplier: 1 },
					{
						type: 'MIN_WAGE_SHORTFALL',
						date,
						minutes: regularMinutes,
						rate: wage.shortfall,
						multiplier: 1,
					},
				);
			}

			const extraMinutes = overtimeMinutes + holidayMinutes + holidayOver8Minutes;
			// 대법원 2009다51158: exempt work on a salary earns extra pay only when the contract says so.
			if (isMonthly && policy.isExempt && contract.overtimeClause !== true) {
				if (extraMinutes > 0) notes.warn('EXEMPT_OVERTIME_CLAUSE_NEEDED', date);
			} else {
				const rate = wage.ordinary;
				const overtime = 1 + (policy.overtimePremium ? rule.overtimeRate : 0);
				const holiday = 1 + (policy.holidayPremium ? rule.holidayRate : 0);
				const holidayOver8 = 1 + (policy.holidayPremium ? rule.holidayOver8Rate : 0);
				entries.push(
					{ type: 'OVERTIME', date, minutes: overtimeMinutes, rate, multiplier: overtime },
					{ type: 'HOLIDAY', date, minutes: holidayMinutes, rate, multiplier: holiday },
					{ type: 'HOLIDAY', date, minutes: holidayOver8Minutes, rate, multiplier: holidayOver8 },
				);
			}

			if (policy.nightPremium !== 'NONE' && nightMinutes > 0) {
				const needsReview = policy.nightPremium === 'REVIEW';
				if (needsReview) notes.warn('NIGHT_PREMIUM_NEEDS_REVIEW', date);
				if (day.hasNightShiftWithBreak) notes.assume('BREAK_TAKEN_IN_DAYTIME');
				const multiplier = rule.nightRate;
				entries.push({ type: 'NIGHT', date, minutes: nightMinutes, rate: wage.ordinary, multiplier, needsReview });
			}
			return entries;
		});
};

const getWeeklyHolidayEntries = (
	{ contract, workLogs, policyOn }: Context,
	period: DateRange,
	wageOn: WageOn,
	notes: Notes,
): HourlyEntry[] => {
	const { wageIncludesWeeklyHoliday: included, wageType } = contract;
	const isIncluded = included === true || (wageType === 'MONTHLY' && included === null);
	if (isIncluded) {
		if (policyOn(period.from).weeklyHoliday) {
			notes.assume('WEEKLY_HOLIDAY_INCLUDED_IN_WAGE');
			// The part for the holiday is not split off, so the minimum wage check may miss a gap.
			if (wageType !== 'MONTHLY') notes.warn('HOLIDAY_IN_HOURLY_WAGE_NOT_CHECKED');
		}
		return [];
	}
	const weekEndsOn = contract.weeklyHolidayDay ?? 'SUN';
	const weekEnds = [...new Set(eachDate(period).map((date) => weekEndOf(date, weekEndsOn)))];

	return weekEnds.flatMap((weekEnd): HourlyEntry[] => {
		if (!policyOn(weekEnd).weeklyHoliday) return [];
		const holiday = evaluateWeeklyHoliday(contract, workLogs, weekEnd);
		if (holiday.status === 'PARTIAL_WEEK') notes.warn('WEEKLY_HOLIDAY_PARTIAL_WEEK', weekEnd);
		// A week that ends after the period belongs to the next calculation.
		if (weekEnd > period.to) return [];
		if (holiday.status === 'MISSING_LOG') notes.warn('WEEKLY_HOLIDAY_MISSING_LOG', ...holiday.missingDates);
		if (holiday.status !== 'EARNED') return [];
		const { minutes, alternativeMinutes } = holiday;
		if (contract.workDays.length > 5) notes.warn('WEEKLY_HOLIDAY_SIX_DAY_WEEK', weekEnd);
		const rate = wageOn(weekEnd).ordinary;
		return [{ type: 'WEEKLY_HOLIDAY', date: weekEnd, minutes, alternativeMinutes, rate, multiplier: 1 }];
	});
};

/** Paid days without work. A monthly salary already covers them. */
const getPaidDayEntries = (
	{ contract, workLogs, policyOn }: Context,
	period: DateRange,
	wageOn: WageOn,
	notes: Notes,
): HourlyEntry[] => {
	const isMonthly = contract.wageType === 'MONTHLY';
	const minutes = getDailyHours(contract) * 60;
	const paidHolidays = new Set<DateString>();

	return workLogs.flatMap((log): HourlyEntry[] => {
		const { workDate: date, status, dayType } = log;
		if (!isWithin(date, period)) return [];
		if (status === 'WORKED' && !isClosedShift(log)) notes.warn('OPEN_SHIFT', date);

		const isPublicHoliday = dayType === 'PUBLIC_HOLIDAY' && policyOn(date).publicHoliday;
		if (status === 'EMPLOYER_CLOSED' && !isPublicHoliday) notes.warn('SHUTDOWN_PAY_NOT_CALCULATED', date);
		if (isMonthly) {
			if (status === 'ABSENT' && !isPublicHoliday) notes.warn('MONTHLY_ABSENCE_NOT_DEDUCTED', date);
			return [];
		}

		const rate = wageOn(date).ordinary;
		if (isPublicHoliday) {
			if (!contract.workDays.includes(weekdayOf(date)) || paidHolidays.has(date)) return [];
			paidHolidays.add(date);
			return [{ type: 'PUBLIC_HOLIDAY', date, minutes, rate, multiplier: 1 }];
		}
		return status === 'PAID_LEAVE' ? [{ type: 'PAID_LEAVE', date, minutes, rate, multiplier: 1 }] : [];
	});
};

const getWageItems = (context: Context, requested: DateRange, notes: Notes): WageItem[] => {
	const { contract, rules, policyOn } = context;
	const period = intersect(requested, { from: contract.startedAt, to: contract.endedAt });
	if (!period) return [];

	const wageOn: WageOn = (date) =>
		getHourlyWage(contract, findWageRule(rules, date), date, policyOn(date).weeklyHoliday);
	if (checkProbation(contract, period.from) === 'NEEDS_INFO') notes.warn('PROBATION_INFO_NEEDED');
	if (period.from < '2024-12-19' && contract.allowances?.length) notes.warn('ORDINARY_WAGE_BEFORE_2024_12_19');

	const entries = [
		...getWorkEntries(context, period, wageOn, notes),
		...getWeeklyHolidayEntries(context, period, wageOn, notes),
		...getPaidDayEntries(context, period, wageOn, notes),
	];
	return [...getFixedItems(context, period, wageOn, notes), ...toItems(entries, context)];
};

const sumConfirmed = (items: WageItem[]): number =>
	items.reduce((sum, { amount, needsReview }) => sum + (needsReview ? 0 : amount), 0);

const settle = (
	dueAmount: number,
	paidAmount: number | null,
	deadline: Deadline,
	asOf: DateString,
	lateInterestRate: number,
): Settlement => {
	const difference = paidAmount === null ? null : dueAmount - paidAmount;
	return {
		...deadline,
		dueAmount,
		paidAmount,
		difference,
		estimatedInterest: calculateLateInterest(difference ?? 0, deadline.interestFrom, asOf, lateInterestRate),
		isExpired: asOf > deadline.expireAt,
	};
};

const getSeveranceItem = (context: Context, asOf: DateString, notes: Notes): WageItem | null => {
	const { contract, workLogs, rules, policyOn } = context;
	const { startedAt, endedAt, weeklyHours } = contract;
	if (!endedAt || endedAt > asOf || !isSeveranceEligible({ startedAt, endedAt, weeklyHours })) return null;

	const window = getAverageWagePeriod(endedAt);
	const hasLogs = [window.from, addDays(window.to, -6)].every((from) =>
		workLogs.some(({ workDate }) => isWithin(workDate, { from, to: addDays(from, 6) })),
	);
	if (contract.wageType !== 'MONTHLY' && !hasLogs) notes.warn('SEVERANCE_LOGS_INCOMPLETE');

	const policy = policyOn(endedAt);
	const hourly = getHourlyWage(contract, findWageRule(rules, endedAt), endedAt, policy.weeklyHoliday);
	const severance = calculateSeverance({
		startedAt,
		endedAt,
		weeklyHours,
		// Its own notes are dropped: they are about days outside the requested period.
		recentWages: sumConfirmed(getWageItems(context, window, new Notes())),
		dailyOrdinaryWage: hourly.ordinary * getDailyHours(contract),
	});
	if (!severance) return null;

	const isInsured = contract.hasDepartureInsurance === true;
	if (isInsured) notes.warn('DEPARTURE_INSURANCE_CHECK_NEEDED');
	return {
		type: 'SEVERANCE',
		month: monthOf(endedAt),
		minutes: null,
		hourlyRate: null,
		multiplier: null,
		amount: severance.amount,
		needsReview: isInsured,
		basis: [
			...getLegalBasis('SEVERANCE', policy, contract.wageType),
			...(isInsured ? ['DEPARTURE_INSURANCE' as const] : []),
		],
	};
};

const calculateScenario = (input: WageCalculationInput, assumedSize: KnownWorkplaceSize | null): WageScenario => {
	const { contract, payments, rules, asOf } = input;
	const notes = new Notes();
	notes.assume('CALENDAR_MONTH_PAY_PERIOD');
	notes.assume('INTEREST_IS_ESTIMATE');
	if (contract.payMonthOffset === undefined) notes.assume('PAID_IN_NEXT_MONTH');
	if (assumedSize) notes.assume('WORKPLACE_SIZE_ASSUMED');
	if (contract.exemptType === 'UNKNOWN') notes.assume('EXEMPT_TYPE_ASSUMED_NONE');
	if (contract.weeklyHours < 40) notes.assume('EVEN_DAILY_HOURS');

	const policyOn = (date: DateString): PayPolicy => {
		const size = getWorkplaceSize(contract, date);
		return getPayPolicy(size === 'UNKNOWN' ? (assumedSize ?? 'UNDER_5') : size, contract);
	};
	const context: Context = { ...input, policyOn };
	const wageItems = getWageItems(context, input.period, notes);
	const { lateInterestRate, limitationYears } = findWageRule(rules, asOf);

	const paidByMonth = new Map<MonthString, number>();
	for (const { month, amount } of payments) paidByMonth.set(month, (paidByMonth.get(month) ?? 0) + amount);

	const months = [...new Set(wageItems.map(({ month }) => month))].sort().map((month): MonthlySettlement => {
		const paid = paidByMonth.get(month) ?? null;
		if (paid === null) notes.warn('PAYMENT_NOT_RECORDED', month);
		const due = sumConfirmed(wageItems.filter((item) => item.month === month));
		const deadline = getWageDeadline(month, contract, limitationYears);
		return { month, ...settle(due, paid, deadline, asOf, lateInterestRate) };
	});

	const severanceItem = getSeveranceItem(context, asOf, notes);
	const severance =
		severanceItem && !severanceItem.needsReview && contract.endedAt
			? settle(
					sumConfirmed([severanceItem]),
					input.severancePaid ?? null,
					getSeveranceDeadline(contract.endedAt, limitationYears),
					asOf,
					lateInterestRate,
				)
			: null;

	if (severance?.paidAmount === null) notes.warn('PAYMENT_NOT_RECORDED', 'SEVERANCE');

	const items = severanceItem ? [...wageItems, severanceItem] : wageItems;
	const settlements: Settlement[] = severance ? [...months, severance] : months;
	const total = (pick: (settlement: Settlement) => number) => settlements.reduce((sum, s) => sum + pick(s), 0);
	return {
		assumedSize,
		items,
		months,
		severance,
		totals: {
			due: total(({ dueAmount }) => dueAmount),
			paid: total(({ paidAmount }) => paidAmount ?? 0),
			difference: total(({ difference }) => Math.max(0, difference ?? 0)),
			estimatedInterest: total(({ estimatedInterest }) => estimatedInterest),
			needsReview: items.reduce((sum, { amount, needsReview }) => sum + (needsReview ? amount : 0), 0),
		},
		...notes.toResult(),
	};
};

/** Pure function: the same input always gives the same result. */
export const calculateWages = (input: WageCalculationInput): WageCalculation => {
	const { contract, period, asOf } = input;
	if (contract.workDays.length === 0 || new Set(contract.workDays).size !== contract.workDays.length) {
		throw new RangeError('workDays must have at least one day and no duplicates');
	}
	if (!(contract.weeklyHours > 0 && contract.weeklyHours <= 40)) {
		throw new RangeError('weeklyHours must be between 0 and 40');
	}
	if (period.from > period.to) throw new RangeError('period.from is after period.to');

	const dates = [...eachDate(period), ...(contract.endedAt ? eachDate(getAverageWagePeriod(contract.endedAt)) : [])];
	const isSizeUnknown = dates.some((date) => getWorkplaceSize(contract, date) === 'UNKNOWN');
	const sizes: (KnownWorkplaceSize | null)[] = isSizeUnknown ? ['UNDER_5', 'FROM_5_TO_29'] : [null];

	return { engineVersion: ENGINE_VERSION, asOf, scenarios: sizes.map((size) => calculateScenario(input, size)) };
};
