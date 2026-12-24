import { WorkDayType } from '../../libs/enums/work-log.enum.js';
import { Weekday } from '../../libs/enums/workplace.enum.js';
import { getBreakMinutes, getDayType, getShiftMinutes, isValidShift } from './shift.js';

describe('shift', () => {
	it('counts whole clock minutes, like the wage engine', () => {
		const minutes = (start: string, end: string) =>
			getShiftMinutes(new Date(`2026-03-02T${start}Z`), new Date(`2026-03-02T${end}Z`));
		expect(minutes('00:00:59', '00:01:00')).toBe(1);
		expect(minutes('00:00:00', '00:00:59')).toBe(0);
	});

	it.each([
		[0, false],
		[1, true],
		[1440, true],
		[1441, false],
	])('a shift of %i minutes is valid: %s', (minutes, expected) => {
		expect(isValidShift(minutes)).toBe(expected);
	});

	it.each([
		['a full shift', 60, 540, 60],
		['exactly 4 hours', 30, 240, 30],
		['a shift under 4 hours', 30, 239, 0],
		['a break as long as the shift', 240, 240, 0],
	])('break for %s', (_, usual, shift, expected) => {
		expect(getBreakMinutes(usual, shift)).toBe(expected);
	});

	it('takes the day type from the agreed week', () => {
		const week = { workDays: [Weekday.MON, Weekday.TUE], weeklyHolidayDay: Weekday.SUN };
		expect(getDayType(week, '2026-03-02')).toBe(WorkDayType.WORKDAY);
		expect(getDayType(week, '2026-03-07')).toBe(WorkDayType.OFF_DAY);
		expect(getDayType(week, '2026-03-08')).toBe(WorkDayType.WEEKLY_HOLIDAY);
		expect(getDayType({ ...week, weeklyHolidayDay: null }, '2026-03-08')).toBe(WorkDayType.OFF_DAY);
	});
});
