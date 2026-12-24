import { addDays, toKstDate, toKstMinutes, weekdayOf, weekEndOf } from './date.js';
import { getDailyHours, MAX_DAILY_HOURS, MAX_WEEKLY_HOURS } from './ordinary-wage.js';
import { PayPolicy } from './policy.js';
import { Contract, DateString, WorkDayType, WorkLog } from './types.js';

const DAY_MINUTES = 24 * 60;
const NIGHT_START = 22 * 60;
const NIGHT_LENGTH = 8 * 60;

export interface WorkedDay {
	date: DateString;
	regularMinutes: number;
	overtimeMinutes: number;
	/** Work on a legal holiday, first 8 hours. */
	holidayMinutes: number;
	holidayOver8Minutes: number;
	/** 22:00–06:00. Overlaps with the minutes above. */
	nightMinutes: number;
	hasNightShiftWithBreak: boolean;
}

/** Minutes between 22:00 and 06:00 Korean time. */
export const countNightMinutes = (startAt: Date, endAt: Date): number => {
	const start = toKstMinutes(startAt);
	const end = toKstMinutes(endAt);
	let minutes = 0;
	// Start one day earlier: a shift from 02:00 is in the night that began the day before.
	for (let day = Math.floor(start / DAY_MINUTES) - 1; day * DAY_MINUTES + NIGHT_START < end; day++) {
		const nightStart = day * DAY_MINUTES + NIGHT_START;
		minutes += Math.max(0, Math.min(end, nightStart + NIGHT_LENGTH) - Math.max(start, nightStart));
	}
	return minutes;
};

type ClosedLog = WorkLog & { startAt: Date; endAt: Date };

export const isClosedShift = (log: WorkLog): log is ClosedLog =>
	log.status === 'WORKED' && log.startAt != null && log.endAt != null;

const measureShift = ({ workDate, startAt, endAt, breakMinutes }: ClosedLog) => {
	const total = toKstMinutes(endAt) - toKstMinutes(startAt);
	if (total <= 0 || total > DAY_MINUTES) throw new RangeError(`Invalid shift length on ${workDate}`);
	if (breakMinutes < 0 || breakMinutes >= total) throw new RangeError(`Invalid break on ${workDate}`);
	if (toKstDate(startAt) !== workDate) throw new RangeError(`Shift does not start on ${workDate}`);

	const worked = total - breakMinutes;
	const night = countNightMinutes(startAt, endAt);
	// The log has no break times, so the break is taken from daytime hours first.
	return { worked, night: Math.min(night, worked), hasNightShiftWithBreak: night > 0 && breakMinutes > 0 };
};

/** A shift belongs to the day it starts on, also when it ends after midnight. */
const groupByDate = (logs: ClosedLog[]) => {
	const sorted = [...logs].sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
	const days = new Map<DateString, { dayType: WorkDayType; worked: number; night: number; nightBreak: boolean }>();
	sorted.forEach((log, index) => {
		if (index > 0 && log.startAt < sorted[index - 1].endAt) {
			throw new RangeError(`Overlapping shifts on ${log.workDate}`);
		}
		const shift = measureShift(log);
		const day = days.get(log.workDate) ?? { dayType: log.dayType, worked: 0, night: 0, nightBreak: false };
		if (day.dayType !== log.dayType) throw new RangeError(`Different day types on ${log.workDate}`);
		day.worked += shift.worked;
		day.night += shift.night;
		day.nightBreak ||= shift.hasNightShiftWithBreak;
		days.set(log.workDate, day);
	});
	return days;
};

/**
 * Splits worked time into regular, overtime and holiday minutes.
 *
 * overtime of a week = total − min(40 h, sum of min(8 h, daily hours)),
 * so an hour over both the daily and the weekly limit is counted once.
 * Logs must cover whole weeks, or the weekly limit is not seen.
 */
export const classifyWorkTime = (
	logs: WorkLog[],
	contract: Contract,
	policyOn: (date: DateString) => PayPolicy,
): WorkedDay[] => {
	const weekEndsOn = contract.weeklyHolidayDay ?? 'SUN';
	// Part-time: every hour over the agreed time is overtime (기간제법 제6조③).
	const isPartTime = contract.weeklyHours < MAX_WEEKLY_HOURS;
	const dailyLimit = (isPartTime ? getDailyHours(contract) : MAX_DAILY_HOURS) * 60;
	const weeklyLimit = Math.min(contract.weeklyHours, MAX_WEEKLY_HOURS) * 60;
	const regularByWeek = new Map<DateString, number>();

	return [...groupByDate(logs.filter(isClosedShift))].map(([date, day]) => {
		const policy = policyOn(date);
		const isLegalHoliday =
			(day.dayType === 'PUBLIC_HOLIDAY' && policy.publicHoliday) ||
			(day.dayType === 'WEEKLY_HOLIDAY' && policy.weeklyHoliday);
		const common = { date, nightMinutes: day.night, hasNightShiftWithBreak: day.nightBreak };

		if (isLegalHoliday) {
			const holidayMinutes = Math.min(day.worked, MAX_DAILY_HOURS * 60);
			const holidayOver8Minutes = day.worked - holidayMinutes;
			return { ...common, regularMinutes: 0, overtimeMinutes: 0, holidayMinutes, holidayOver8Minutes };
		}

		const week = weekEndOf(date, weekEndsOn);
		const used = regularByWeek.get(week) ?? 0;
		const regularMinutes = Math.min(day.worked, dailyLimit, weeklyLimit - used);
		regularByWeek.set(week, used + regularMinutes);
		const overtimeMinutes = day.worked - regularMinutes;
		return { ...common, regularMinutes, overtimeMinutes, holidayMinutes: 0, holidayOver8Minutes: 0 };
	});
};

/** Agreed working days of the week that ends on `weekEnd`. */
export const getAgreedDates = (contract: Contract, weekEnd: DateString): DateString[] =>
	Array.from({ length: 7 }, (_, index) => addDays(weekEnd, index - 6)).filter((date) =>
		contract.workDays.includes(weekdayOf(date)),
	);
