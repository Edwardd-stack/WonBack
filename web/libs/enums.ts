import type { CaseStatus, CaseType, EvidenceType, ExemptType, Industry, Region, Weekday } from '@/gql/graphql';

/** The order in which the choices are shown. The API gives its enums as types only. */
export const enumValues = {
	weekday: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
	region: [
		'SEOUL',
		'GYEONGGI',
		'INCHEON',
		'BUSAN',
		'DAEGU',
		'GWANGJU',
		'DAEJEON',
		'ULSAN',
		'SEJONG',
		'GANGWON',
		'CHUNGBUK',
		'CHUNGNAM',
		'JEONBUK',
		'JEONNAM',
		'GYEONGBUK',
		'GYEONGNAM',
		'JEJU',
	],
	industry: ['MANUFACTURING', 'CONSTRUCTION', 'AGRICULTURE', 'FISHERY', 'SERVICE', 'RESTAURANT', 'LOGISTICS', 'ETC'],
	exemptType: ['NONE', 'AGRI_LIVESTOCK_FISHERY', 'SURVEILLANCE_APPROVED', 'MANAGER', 'UNKNOWN'],
	evidenceType: ['CONTRACT', 'PAYSLIP', 'SCHEDULE', 'BANK_RECORD', 'CHAT', 'PHOTO', 'ETC'],
	caseStatus: ['DRAFT', 'SUBMITTED', 'MATCHED', 'FILED', 'RESOLVED', 'CLOSED'],
	caseType: [
		'BASE_WAGE',
		'OVERTIME',
		'NIGHT',
		'HOLIDAY',
		'WEEKLY_HOLIDAY',
		'MIN_WAGE_SHORTFALL',
		'SEVERANCE',
		'DEDUCTION',
		'SHUTDOWN_ALLOWANCE',
	],
} as const satisfies {
	weekday: Weekday[];
	region: Region[];
	industry: Industry[];
	exemptType: ExemptType[];
	evidenceType: EvidenceType[];
	caseStatus: CaseStatus[];
	caseType: CaseType[];
};
