import type { AssumptionCode, WageItemType, WageType, WarningCode, Weekday, WorkplaceSize } from '@wonback/wage-engine';

// Korean only: the document is for readers in Korea. The web client has its own texts in every language.

export const ITEM_KO: Record<WageItemType, string> = {
	BASE_WAGE: '기본 근로',
	ALLOWANCE: '고정 수당',
	MIN_WAGE_SHORTFALL: '최저임금 기준 보정',
	OVERTIME: '연장 근로',
	NIGHT: '야간 근로 가산',
	HOLIDAY: '휴일 근로',
	WEEKLY_HOLIDAY: '주휴수당',
	PUBLIC_HOLIDAY: '유급 공휴일',
	PAID_LEAVE: '유급 휴가',
	SEVERANCE: '퇴직금',
};

export const WAGE_TYPE_KO: Record<WageType, string> = { HOURLY: '시급', DAILY: '일급', MONTHLY: '월급' };

export const WEEKDAY_KO: Record<Weekday, string> = {
	MON: '월',
	TUE: '화',
	WED: '수',
	THU: '목',
	FRI: '금',
	SAT: '토',
	SUN: '일',
};

export const SIZE_KO: Record<WorkplaceSize, string> = {
	UNDER_5: '5명 미만',
	FROM_5_TO_29: '5–29명',
	OVER_30: '30명 이상',
	UNKNOWN: '확인되지 않음',
};

export const ASSUMPTION_KO: Record<AssumptionCode, string> = {
	WORKPLACE_SIZE_ASSUMED: '사업장 인원을 알 수 없어 두 가지 경우로 나누어 계산했습니다.',
	EXEMPT_TYPE_ASSUMED_NONE: '근로시간 규정이 적용되는 업무로 보고 계산했습니다.',
	EVEN_DAILY_HOURS: '주 소정근로시간을 근무 요일에 똑같이 나누었습니다.',
	CALENDAR_MONTH_PAY_PERIOD: '급여 산정 기간을 매월 1일부터 말일까지로 보았습니다.',
	PAID_IN_NEXT_MONTH: '급여를 다음 달에 지급하는 것으로 보았습니다.',
	PRORATED_BY_CALENDAR_DAYS: '한 달을 모두 근무하지 않은 달은 날짜 수로 나누어 계산했습니다.',
	WEEKLY_HOLIDAY_INCLUDED_IN_WAGE: '약정 급여에 주휴수당이 포함된 것으로 보았습니다.',
	BREAK_TAKEN_IN_DAYTIME: '휴게시간은 야간이 아닌 시간에 사용한 것으로 보았습니다.',
	INTEREST_IS_ESTIMATE: '지연이자는 참고용 추정치이며 차이 금액에 포함하지 않았습니다.',
};

export const WARNING_KO: Record<WarningCode, string> = {
	OPEN_SHIFT: '퇴근 시간이 없는 기록은 계산에서 제외했습니다.',
	WEEKLY_HOLIDAY_MISSING_LOG: '기록이 없는 근무일이 있어 해당 주의 주휴수당을 계산하지 않았습니다.',
	WEEKLY_HOLIDAY_PARTIAL_WEEK: '근무 시작 또는 종료가 있는 주의 주휴수당은 확인이 필요합니다.',
	WEEKLY_HOLIDAY_SIX_DAY_WEEK: '주 6일 이상 근무의 주휴수당은 계산 방식에 따라 금액이 다를 수 있습니다.',
	HOLIDAY_IN_HOURLY_WAGE_NOT_CHECKED: '급여에 포함된 주휴수당의 금액은 따로 확인하지 않았습니다.',
	MONTHLY_ABSENCE_NOT_DEDUCTED: '월급에서 결근일을 빼지 않고 계산했습니다.',
	SHUTDOWN_PAY_NOT_CALCULATED: '사업장 휴업일의 수당은 계산하지 않았습니다.',
	EXEMPT_OVERTIME_CLAUSE_NEEDED: '추가 근로 수당에 대한 계약 내용을 확인해야 합니다.',
	NIGHT_PREMIUM_NEEDS_REVIEW: '야간 근로 가산은 업무 성격에 따라 확인이 필요하여 합계에서 제외했습니다.',
	PROBATION_INFO_NEEDED: '수습 기간의 계약 내용을 확인해야 합니다.',
	ORDINARY_WAGE_BEFORE_2024_12_19: '2024년 12월 19일 이전 기간은 통상임금 기준이 다를 수 있습니다.',
	PAYMENT_NOT_RECORDED: '지급액을 입력하지 않은 달은 차이를 계산하지 않았습니다.',
	SEVERANCE_LOGS_INCOMPLETE: '퇴직 전 3개월의 기록이 부족하여 퇴직금이 다를 수 있습니다.',
	DEPARTURE_INSURANCE_CHECK_NEEDED: '출국만기보험으로 받은 금액을 확인해야 합니다.',
};
