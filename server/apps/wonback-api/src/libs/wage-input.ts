import type { Contract, WorkLog as EngineWorkLog } from '@wonback/wage-engine';
import type { WorkLog } from './dto/work-log/work-log.js';
import type { Workplace } from './dto/workplace/workplace.js';

/** An API enum value as the plain text that the wage engine uses. `enums.spec.ts` checks that both match. */
const plain = <T extends string>(value: T) => value as `${T}`;

export const toContract = (workplace: Workplace): Contract => ({
	wageType: plain(workplace.wageType),
	wageAmount: workplace.wageAmount,
	allowances: workplace.wageAllowances,
	wageIncludesWeeklyHoliday: workplace.wageIncludesWeeklyHoliday,
	weeklyHours: workplace.weeklyHours,
	workDays: workplace.workDays.map(plain),
	weeklyHolidayDay: workplace.weeklyHolidayDay && plain(workplace.weeklyHolidayDay),
	payDay: workplace.payDay,
	// Left out when unknown: the engine then reports its assumption.
	...(workplace.payMonthOffset !== null && { payMonthOffset: workplace.payMonthOffset === 0 ? 0 : 1 }),
	startedAt: workplace.startedAt,
	endedAt: workplace.endedAt,
	workplaceSize: plain(workplace.workplaceSize),
	workplaceSizeHistory: workplace.workplaceSizeHistory.map(({ from, to, size }) => ({ from, to, size: plain(size) })),
	exemptType: plain(workplace.workplaceExemptType),
	overtimeClause: workplace.overtimeClause,
	contractMonths: workplace.contractMonths,
	probationMonths: workplace.probationMonths,
	isSimpleLabor: workplace.isSimpleLabor,
	hasDepartureInsurance: workplace.hasDepartureInsurance,
});

export const toEngineLog = (log: WorkLog): EngineWorkLog => ({
	workDate: log.workDate,
	status: plain(log.workStatus),
	dayType: plain(log.workDayType),
	startAt: log.workStartAt,
	endAt: log.workEndAt,
	breakMinutes: log.workBreakMinutes,
});
