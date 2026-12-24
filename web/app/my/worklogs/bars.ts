import type { GetWorkLogSummaryQuery, WorkLogFieldsFragment } from '@/gql/graphql';
import { addDays, toInstant, type DateString } from '@/libs/date';

export type WorkDaySummary = GetWorkLogSummaryQuery['getWorkLogSummary']['days'][number];

const DAY = 24 * 60;
/** 22:00–06:00, for the day itself and for a shift that runs into the next one. */
const NIGHTS = [
	[0, 6 * 60],
	[22 * 60, DAY + 6 * 60],
	[DAY + 22 * 60, 2 * DAY],
] as const;

export type PartKind = 'regular' | 'overtime' | 'holiday' | 'night';
/** Minutes from 00:00 of the day the shift starts on. */
export interface Part {
	kind: PartKind;
	from: number;
	to: number;
}

type Shift = Pick<WorkLogFieldsFragment, 'workStartAt' | 'workEndAt'>;
type Split = Pick<WorkDaySummary, 'overtimeMinutes' | 'holidayMinutes'>;

/**
 * Where the coloured parts of a day are drawn. How long each part is comes from the API;
 * here the overtime is put at the end of the day, and the night hours are drawn over both.
 */
export const getParts = (date: DateString, shifts: Shift[], split: Split | undefined): Part[] => {
	const midnight = Date.parse(toInstant(date, '00:00'));
	const minuteOf = (instant: string) => Math.round((Date.parse(instant) - midnight) / 60_000);
	let overtime = split?.overtimeMinutes ?? 0;
	const base: PartKind = split && split.holidayMinutes > 0 ? 'holiday' : 'regular';

	const spans = shifts
		.flatMap(({ workStartAt, workEndAt }) =>
			workStartAt && workEndAt ? [{ from: minuteOf(workStartAt), to: minuteOf(workEndAt) }] : [],
		)
		.toSorted((a, b) => b.from - a.from);
	const parts: Part[] = [];
	for (const { from, to } of spans) {
		const change = Math.max(from, to - overtime);
		overtime -= to - change;
		if (change > from) parts.push({ kind: base, from, to: change });
		if (to > change) parts.push({ kind: 'overtime', from: change, to });
		for (const [start, end] of NIGHTS) {
			if (Math.max(from, start) < Math.min(to, end)) {
				parts.push({ kind: 'night', from: Math.max(from, start), to: Math.min(to, end) });
			}
		}
	}
	return parts;
};

/** The hours that the axis shows: 6–24, wider when somebody worked outside of them. */
export const getAxis = (parts: Part[]): { from: number; to: number; ticks: number[] } => {
	const from = Math.min(6 * 60, ...parts.map((part) => Math.floor(part.from / 360) * 360));
	const to = Math.max(DAY, ...parts.map((part) => Math.ceil(part.to / 360) * 360));
	const ticks = Array.from({ length: (to - from) / 360 + 1 }, (_, i) => (from + i * 360) / 60);
	return { from, to, ticks };
};

/** Every day of the week rows of a month. Days of the months next to it are null. */
export const getWeeks = (first: DateString, last: DateString): (DateString | null)[][] => {
	const lead = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7;
	const cells: (DateString | null)[] = Array.from({ length: lead }, () => null);
	for (let date = first; date <= last; date = addDays(date, 1)) cells.push(date);
	while (cells.length % 7) cells.push(null);
	return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
};
