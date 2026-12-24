/** `2026-03-02`, always a Korean day. */
export type DateString = string;
/** `2026-03` */
export type MonthString = string;

const KST = 9 * 60 * 60 * 1000;
const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

/** Korea has no daylight saving time, so a fixed offset is right for every day of the contract periods here. */
const inKorea = (instant: string | number | Date) => new Date(new Date(instant).getTime() + KST).toISOString();

export const toKstDate = (instant: string | number | Date): DateString => inKorea(instant).slice(0, 10);
export const toKstTime = (instant: string | number | Date): string => inKorea(instant).slice(11, 16);
/** A Korean wall-clock time as the API wants it. */
export const toInstant = (date: DateString, time: string): string => `${date}T${time}:00+09:00`;

export const monthOf = (date: DateString): MonthString => date.slice(0, 7);
export const weekdayOf = (date: DateString): Weekday => WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
export const addDays = (date: DateString, days: number): DateString =>
	new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

export const addMonths = (month: MonthString, count: number): MonthString => {
	const [year, index] = month.split('-').map(Number);
	return new Date(Date.UTC(year, index - 1 + count, 1)).toISOString().slice(0, 7);
};
export const firstDay = (month: MonthString): DateString => `${month}-01`;
export const lastDay = (month: MonthString): DateString => addDays(firstDay(addMonths(month, 1)), -1);

export const monthsBetween = (from: MonthString, to: MonthString): MonthString[] => {
	const months: MonthString[] = [];
	for (let month = from; month <= to; month = addMonths(month, 1)) months.push(month);
	return months;
};

/** An end that is not after the start belongs to the next day: 22:00–06:00. */
export const shiftInstants = (date: DateString, start: string, end: string) => ({
	workStartAt: toInstant(date, start),
	workEndAt: toInstant(end > start ? date : addDays(date, 1), end),
});

/** `2026. 9. 1.` */
export const formatDate = (date: DateString): string => {
	const [year, month, day] = date.split('-').map(Number);
	return `${year}. ${month}. ${day}.`;
};
