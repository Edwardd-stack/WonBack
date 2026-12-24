/** Calendar date in Korea, `YYYY-MM-DD`. */
export type DateString = string;
/** Calendar month in Korea, `YYYY-MM`. */
export type MonthString = string;

export type WageType = 'HOURLY' | 'DAILY' | 'MONTHLY';
export type Weekday = 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN';
export type WorkplaceSize = 'UNDER_5' | 'FROM_5_TO_29' | 'OVER_30' | 'UNKNOWN';
export type KnownWorkplaceSize = Exclude<WorkplaceSize, 'UNKNOWN'>;
/** Work that is exempt from the working-hour rules (근로기준법 제63조). */
export type ExemptType = 'NONE' | 'AGRI_LIVESTOCK_FISHERY' | 'SURVEILLANCE_APPROVED' | 'MANAGER' | 'UNKNOWN';
export type WorkStatus = 'WORKED' | 'ABSENT' | 'PAID_LEAVE' | 'EMPLOYER_CLOSED';
export type WorkDayType = 'WORKDAY' | 'OFF_DAY' | 'WEEKLY_HOLIDAY' | 'PUBLIC_HOLIDAY';

export interface DateRange {
	from: DateString;
	to: DateString;
}

/** Rates that are valid from a given date. They are passed in, never hard-coded in a calculation. */
export interface WageRule {
	effectiveFrom: DateString;
	effectiveTo: DateString | null;
	minHourlyWage: number;
	overtimeRate: number;
	nightRate: number;
	holidayRate: number;
	holidayOver8Rate: number;
	lateInterestRate: number;
	probationMinRate: number;
	limitationYears: number;
}

export interface Allowance {
	name: string;
	/** Fixed monthly amount in won. */
	amount: number;
	/** Counts toward the ordinary wage (통상임금). */
	isOrdinary: boolean;
}

export interface Contract {
	wageType: WageType;
	/** Won per hour, day or month, depending on `wageType`. */
	wageAmount: number;
	allowances?: Allowance[];
	/** null = the worker does not know. */
	wageIncludesWeeklyHoliday: boolean | null;
	/** Agreed hours per week, 40 at most. */
	weeklyHours: number;
	/** Agreed working days. */
	workDays: Weekday[];
	/** Paid weekly holiday, Sunday when omitted. */
	weeklyHolidayDay?: Weekday | null;
	payDay: number;
	/** 0 = paid in the same month, 1 = paid in the next month (default). */
	payMonthOffset?: 0 | 1;
	startedAt: DateString;
	/** Last day of the employment relationship. */
	endedAt?: DateString | null;
	workplaceSize: WorkplaceSize;
	workplaceSizeHistory?: (DateRange & { size: WorkplaceSize })[];
	exemptType: ExemptType;
	/** The contract promises pay for extra hours. Matters for exempt work only. */
	overtimeClause?: boolean | null;
	contractMonths?: number | null;
	probationMonths?: number | null;
	/** The job is on the simple-labour list, where a probation reduction is not allowed. null = unknown. */
	isSimpleLabor?: boolean | null;
	hasDepartureInsurance?: boolean | null;
}

export interface WorkLog {
	workDate: DateString;
	status: WorkStatus;
	dayType: WorkDayType;
	startAt?: Date | null;
	/** null while the shift is still open. */
	endAt?: Date | null;
	/** Free break time only. Waiting time counts as work. */
	breakMinutes: number;
}
