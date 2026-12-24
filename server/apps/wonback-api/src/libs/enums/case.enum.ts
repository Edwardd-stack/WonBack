import { registerEnumType } from '@nestjs/graphql';

export enum CaseStatus {
	DRAFT = 'DRAFT',
	SUBMITTED = 'SUBMITTED',
	MATCHED = 'MATCHED',
	FILED = 'FILED',
	RESOLVED = 'RESOLVED',
	CLOSED = 'CLOSED',
	DELETE = 'DELETE',
}
registerEnumType(CaseStatus, { name: 'CaseStatus' });

export enum CaseType {
	BASE_WAGE = 'BASE_WAGE',
	MIN_WAGE_SHORTFALL = 'MIN_WAGE_SHORTFALL',
	OVERTIME = 'OVERTIME',
	NIGHT = 'NIGHT',
	HOLIDAY = 'HOLIDAY',
	WEEKLY_HOLIDAY = 'WEEKLY_HOLIDAY',
	SHUTDOWN_ALLOWANCE = 'SHUTDOWN_ALLOWANCE',
	SEVERANCE = 'SEVERANCE',
	DEDUCTION = 'DEDUCTION',
}
registerEnumType(CaseType, { name: 'CaseType' });

/** Won. Shown in anonymous summaries instead of the amount. */
export enum CaseAmountRange {
	UNDER_1M = 'UNDER_1M',
	FROM_1M_TO_3M = 'FROM_1M_TO_3M',
	FROM_3M_TO_5M = 'FROM_3M_TO_5M',
	FROM_5M_TO_10M = 'FROM_5M_TO_10M',
	OVER_10M = 'OVER_10M',
}
registerEnumType(CaseAmountRange, { name: 'CaseAmountRange' });

export enum CaseEventType {
	STATUS_CHANGED = 'STATUS_CHANGED',
	CASE_VIEWED = 'CASE_VIEWED',
	EVIDENCE_VIEWED = 'EVIDENCE_VIEWED',
	CONSENT_GIVEN = 'CONSENT_GIVEN',
	CONSENT_REVOKED = 'CONSENT_REVOKED',
	CALCULATED = 'CALCULATED',
	PETITION_CONFIRMED = 'PETITION_CONFIRMED',
}
registerEnumType(CaseEventType, { name: 'CaseEventType' });
