import { describe, expect, it } from 'vitest';
import { addMonths, lastDay, monthsBetween, shiftInstants, toKstDate, toKstTime, weekdayOf } from './date';

describe('Korean days', () => {
	it('uses the Korean day whatever the time zone of the reader is', () => {
		expect(toKstDate('2026-03-01T15:00:00Z')).toBe('2026-03-02');
		expect(toKstDate('2026-03-01T14:59:59Z')).toBe('2026-03-01');
		expect(toKstTime('2026-03-01T15:05:00Z')).toBe('00:05');
		expect(weekdayOf('2026-03-02')).toBe('MON');
	});

	it('counts months over the year end', () => {
		expect(addMonths('2026-12', 1)).toBe('2027-01');
		expect(addMonths('2026-01', -1)).toBe('2025-12');
		expect(lastDay('2028-02')).toBe('2028-02-29');
		expect(monthsBetween('2026-11', '2027-01')).toEqual(['2026-11', '2026-12', '2027-01']);
	});

	it('puts the end of a night shift on the next day', () => {
		expect(shiftInstants('2026-03-31', '22:00', '06:00')).toEqual({
			workStartAt: '2026-03-31T22:00:00+09:00',
			workEndAt: '2026-04-01T06:00:00+09:00',
		});
		expect(shiftInstants('2026-03-31', '09:00', '18:00').workEndAt).toBe('2026-03-31T18:00:00+09:00');
	});
});
