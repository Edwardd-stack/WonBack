import { addDays } from './date.js';
import { getWeeklyHolidayHours, MAX_DAILY_HOURS, MAX_WEEKLY_HOURS } from './ordinary-wage.js';
import { MIN_WEEKLY_HOURS } from './policy.js';
import { Contract, DateString, WorkLog } from './types.js';
import { getAgreedDates } from './work-time.js';

export type WeeklyHolidayStatus =
	| 'EARNED'
	/** Under 15 agreed hours a week. */
	| 'SHORT_HOURS'
	/** The employment did not last the whole week. */
	| 'PARTIAL_WEEK'
	| 'ABSENT'
	| 'NOT_WORKED'
	/** An agreed working day has no record, so attendance cannot be confirmed. */
	| 'MISSING_LOG';

export interface WeeklyHoliday {
	/** Last day of the week, the paid holiday itself. */
	date: DateString;
	status: WeeklyHolidayStatus;
	minutes: number;
	/** Result of the common "hours ÷ 40 × 8" formula. Differs for a 6-day week. */
	alternativeMinutes: number;
	missingDates: DateString[];
}

/** Paid weekly holiday (주휴수당) of the week that ends on `weekEnd`. 근로기준법 제55조①, 시행령 제30조① */
export const evaluateWeeklyHoliday = (contract: Contract, logs: WorkLog[], weekEnd: DateString): WeeklyHoliday => {
	const result = (status: WeeklyHolidayStatus, missingDates: DateString[] = []): WeeklyHoliday => {
		const isEarned = status === 'EARNED';
		const alternativeHours = (Math.min(contract.weeklyHours, MAX_WEEKLY_HOURS) / MAX_WEEKLY_HOURS) * MAX_DAILY_HOURS;
		return {
			date: weekEnd,
			status,
			minutes: isEarned ? getWeeklyHolidayHours(contract) * 60 : 0,
			alternativeMinutes: isEarned ? alternativeHours * 60 : 0,
			missingDates,
		};
	};

	if (contract.weeklyHours < MIN_WEEKLY_HOURS) return result('SHORT_HOURS');
	if (contract.startedAt > addDays(weekEnd, -6) || (contract.endedAt != null && contract.endedAt < weekEnd)) {
		return result('PARTIAL_WEEK');
	}

	const agreedDates = getAgreedDates(contract, weekEnd);
	const agreedLogs = logs.filter(({ workDate }) => agreedDates.includes(workDate));
	// Leave, closed days and public holidays are not working days, so they do not break attendance.
	const isExcused = (log: WorkLog) => log.status !== 'ABSENT' || log.dayType === 'PUBLIC_HOLIDAY';
	if (!agreedLogs.every(isExcused)) return result('ABSENT');

	const missingDates = agreedDates.filter((date) => !agreedLogs.some(({ workDate }) => workDate === date));
	if (missingDates.length > 0) return result('MISSING_LOG', missingDates);
	return result(agreedLogs.some(({ status }) => status === 'WORKED') ? 'EARNED' : 'NOT_WORKED');
};
