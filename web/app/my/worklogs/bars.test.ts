import { describe, expect, it } from 'vitest';
import { shiftInstants } from '@/libs/date';
import { getAxis, getParts, getWeeks } from './bars';

const DATE = '2026-03-02';
const none = { overtimeMinutes: 0, holidayMinutes: 0 };

describe('getParts', () => {
	it('puts the overtime at the end and draws the night over it', () => {
		const parts = getParts(DATE, [shiftInstants(DATE, '09:00', '23:00')], { ...none, overtimeMinutes: 300 });
		expect(parts).toEqual([
			{ kind: 'regular', from: 540, to: 1080 },
			{ kind: 'overtime', from: 1080, to: 1380 },
			{ kind: 'night', from: 1320, to: 1380 },
		]);
	});

	it('follows a night shift into the next day', () => {
		expect(getParts(DATE, [shiftInstants(DATE, '22:00', '07:00')], none)).toEqual([
			{ kind: 'regular', from: 1320, to: 1860 },
			{ kind: 'night', from: 1320, to: 1800 },
		]);
	});

	it('takes the overtime from the last shift first', () => {
		const shifts = [shiftInstants(DATE, '08:00', '14:00'), shiftInstants(DATE, '15:00', '18:00')];
		expect(getParts(DATE, shifts, { ...none, overtimeMinutes: 240 })).toEqual([
			{ kind: 'overtime', from: 900, to: 1080 },
			{ kind: 'regular', from: 480, to: 780 },
			{ kind: 'overtime', from: 780, to: 840 },
		]);
	});

	it('leaves out a shift without an end', () => {
		expect(getParts(DATE, [{ workStartAt: '2026-03-02T00:00:00Z', workEndAt: null }], undefined)).toEqual([]);
	});
});

it('shows 6–24 hours, and more only when needed', () => {
	expect(getAxis([])).toEqual({ from: 360, to: 1440, ticks: [6, 12, 18, 24] });
	expect(getAxis([{ kind: 'regular', from: 300, to: 1860 }])).toEqual({
		from: 0,
		to: 2160,
		ticks: [0, 6, 12, 18, 24, 30, 36],
	});
});

it('fills the weeks of a month from Monday', () => {
	const weeks = getWeeks('2026-03-01', '2026-03-31');
	expect(weeks).toHaveLength(6);
	expect(weeks[0]).toEqual([null, null, null, null, null, null, '2026-03-01']);
	expect(weeks.at(-1)?.slice(0, 3)).toEqual(['2026-03-30', '2026-03-31', null]);
});
