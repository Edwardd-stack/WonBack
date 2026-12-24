import { addDays, dayOfMonth, monthOf } from './date.js';
import { getPayPolicy, getWorkplaceSize } from './policy.js';
import { Contract, DateRange, DateString, KnownWorkplaceSize, MonthString, WorkLog, WorkStatus } from './types.js';
import { classifyWorkTime, isClosedShift } from './work-time.js';

export interface DaySummary {
	date: DateString;
	regularMinutes: number;
	overtimeMinutes: number;
	/** Work on a legal holiday, hours over 8 included. */
	holidayMinutes: number;
	/** 22:00–06:00. Already part of the minutes above. */
	nightMinutes: number;
}

export interface MonthSummary {
	month: MonthString;
	/** regular + overtime + holiday */
	workedMinutes: number;
	regularMinutes: number;
	overtimeMinutes: number;
	/** Work on a legal holiday, hours over 8 included. */
	holidayMinutes: number;
	/** 22:00–06:00. Already part of the minutes above. */
	nightMinutes: number;
	workedDays: number;
	absentDays: number;
	paidLeaveDays: number;
	employerClosedDays: number;
	/** Shifts without an end. Their time is not counted. */
	openShifts: number;
	/** The split depends on the number of employees, which is unknown. Shown as for a workplace under 5. */
	needsWorkplaceSize: boolean;
	/** Days with finished work, by the day the shift starts on. */
	days: DaySummary[];
}

/** Logs needed for a month: a week may begin in the month before, and its hours count toward the weekly limit. */
export const getMonthLogRange = (month: MonthString): DateRange => ({
	from: addDays(`${month}-01`, -6),
	to: dayOfMonth(month, 31),
});

/**
 * Hours of one Korean calendar month, split by the same rules as the wage calculation.
 * A shift belongs to the month it starts in, so no hour is counted in two months.
 * `workLogs` must cover `getMonthLogRange(month)`.
 */
export const summarizeMonth = (contract: Contract, workLogs: WorkLog[], month: MonthString): MonthSummary => {
	const split = (unknownSize: KnownWorkplaceSize) => {
		const days = classifyWorkTime(workLogs, contract, (date) => {
			const size = getWorkplaceSize(contract, date);
			return getPayPolicy(size === 'UNKNOWN' ? unknownSize : size, contract);
		})
			.filter(({ date }) => monthOf(date) === month)
			.map((day): DaySummary => ({
				date: day.date,
				regularMinutes: day.regularMinutes,
				overtimeMinutes: day.overtimeMinutes,
				holidayMinutes: day.holidayMinutes + day.holidayOver8Minutes,
				nightMinutes: day.nightMinutes,
			}));
		const sum = (pick: (day: DaySummary) => number) => days.reduce((total, day) => total + pick(day), 0);

		const regularMinutes = sum((day) => day.regularMinutes);
		const overtimeMinutes = sum((day) => day.overtimeMinutes);
		const holidayMinutes = sum((day) => day.holidayMinutes);
		return {
			workedMinutes: regularMinutes + overtimeMinutes + holidayMinutes,
			regularMinutes,
			overtimeMinutes,
			holidayMinutes,
			nightMinutes: sum((day) => day.nightMinutes),
			workedDays: days.length,
			days,
		};
	};

	const hours = split('UNDER_5');
	const alternative = split('FROM_5_TO_29');
	const inMonth = workLogs.filter(({ workDate }) => monthOf(workDate) === month);
	const countDays = (status: WorkStatus) => inMonth.filter((log) => log.status === status).length;
	return {
		month,
		...hours,
		absentDays: countDays('ABSENT'),
		paidLeaveDays: countDays('PAID_LEAVE'),
		employerClosedDays: countDays('EMPLOYER_CLOSED'),
		openShifts: inMonth.filter((log) => log.status === 'WORKED' && !isClosedShift(log)).length,
		needsWorkplaceSize:
			hours.regularMinutes !== alternative.regularMinutes || hours.overtimeMinutes !== alternative.overtimeMinutes,
	};
};
