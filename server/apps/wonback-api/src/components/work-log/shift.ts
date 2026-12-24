import { type DateString, toKstMinutes, weekdayOf } from '@wonback/wage-engine';
import type { Workplace } from '../../libs/dto/workplace/workplace.js';
import { WorkDayType } from '../../libs/enums/work-log.enum.js';

/** Breaks are required by law from 4 hours of work (근로기준법 제54조). */
const MIN_MINUTES_WITH_BREAK = 4 * 60;
const MAX_SHIFT_MINUTES = 24 * 60;

/** Whole minutes on the clock, the same way the wage engine counts them. */
export const getShiftMinutes = (startAt: Date, endAt: Date): number => toKstMinutes(endAt) - toKstMinutes(startAt);

export const isValidShift = (minutes: number): boolean => minutes >= 1 && minutes <= MAX_SHIFT_MINUTES;

/** The usual break, or none when the shift was too short to have one. */
export const getBreakMinutes = (usualBreak: number, shiftMinutes: number): number =>
	shiftMinutes >= MIN_MINUTES_WITH_BREAK && usualBreak < shiftMinutes ? usualBreak : 0;

/** From the agreed week only: a public holiday is not known here, the worker marks it. */
export const getDayType = (
	{ workDays, weeklyHolidayDay }: Pick<Workplace, 'workDays' | 'weeklyHolidayDay'>,
	date: DateString,
): WorkDayType => {
	const weekday = weekdayOf(date);
	if (weekday === weeklyHolidayDay) return WorkDayType.WEEKLY_HOLIDAY;
	return workDays.some((day) => day === weekday) ? WorkDayType.WORKDAY : WorkDayType.OFF_DAY;
};
