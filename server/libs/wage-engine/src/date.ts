import { DateRange, DateString, MonthString, Weekday } from './types.js';

const DAY_MS = 86_400_000;
const KST_OFFSET_MS = 9 * 3_600_000;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Index follows `Date.getUTCDay()`. */
const WEEKDAYS: Weekday[] = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

const format = (ms: number): DateString => new Date(ms).toISOString().slice(0, 10);

const parse = (date: DateString): number => {
	const ms = DATE_PATTERN.test(date) ? Date.parse(`${date}T00:00:00Z`) : NaN;
	if (Number.isNaN(ms) || format(ms) !== date) throw new RangeError(`Invalid date: ${date}`);
	return ms;
};

export const addDays = (date: DateString, days: number): DateString => format(parse(date) + days * DAY_MS);

/** Days from `from` to `to`, 0 for the same day. */
export const daysBetween = (from: DateString, to: DateString): number => (parse(to) - parse(from)) / DAY_MS;

export const daysInMonth = (month: MonthString): number => {
	const [year, monthNumber] = month.split('-').map(Number);
	return new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
};

/** A day that the month does not have becomes its last day. */
export const dayOfMonth = (month: MonthString, day: number): DateString =>
	`${month}-${String(Math.min(day, daysInMonth(month))).padStart(2, '0')}`;

export const addMonths = (date: DateString, months: number): DateString => {
	const base = new Date(parse(date));
	const first = format(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + months, 1));
	return dayOfMonth(monthOf(first), base.getUTCDate());
};

export const addYears = (date: DateString, years: number): DateString => addMonths(date, years * 12);

export const monthOf = (date: DateString): MonthString => date.slice(0, 7);

export const weekdayOf = (date: DateString): Weekday => WEEKDAYS[new Date(parse(date)).getUTCDay()];

/** Last day of the 7-day work week, which ends on the paid weekly holiday. */
export const weekEndOf = (date: DateString, weekEndsOn: Weekday): DateString =>
	addDays(date, (WEEKDAYS.indexOf(weekEndsOn) - WEEKDAYS.indexOf(weekdayOf(date)) + 7) % 7);

export const isWithin = (date: DateString, range: { from: DateString; to?: DateString | null }): boolean =>
	date >= range.from && (range.to == null || date <= range.to);

export const eachDate = ({ from, to }: DateRange): DateString[] =>
	Array.from({ length: Math.max(0, daysBetween(from, to) + 1) }, (_, index) => addDays(from, index));

/** Overlap of two ranges, or null when they do not meet. */
export const intersect = (a: DateRange, b: { from: DateString; to?: DateString | null }): DateRange | null => {
	const from = a.from > b.from ? a.from : b.from;
	const to = b.to != null && b.to < a.to ? b.to : a.to;
	return from <= to ? { from, to } : null;
};

/** Minutes since the epoch on a Korean wall clock. Korea has no daylight saving time. */
export const toKstMinutes = (instant: Date): number => Math.floor((instant.getTime() + KST_OFFSET_MS) / 60_000);

export const toKstDate = (instant: Date): DateString => format(instant.getTime() + KST_OFFSET_MS);
