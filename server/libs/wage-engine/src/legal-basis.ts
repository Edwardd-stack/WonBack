import { PayPolicy } from './policy.js';
import { WageType } from './types.js';

const LAW = 'https://www.law.go.kr/법령';
const CASE = 'https://www.law.go.kr/판례';

/** Sources that a result item can refer to. */
export const LEGAL_BASIS = {
	WAGE_PAYMENT: { title: '근로기준법 제43조', url: `${LAW}/근로기준법` },
	OVERTIME: { title: '근로기준법 제56조 제1항', url: `${LAW}/근로기준법` },
	HOLIDAY_WORK: { title: '근로기준법 제56조 제2항', url: `${LAW}/근로기준법` },
	NIGHT_WORK: { title: '근로기준법 제56조 제3항', url: `${LAW}/근로기준법` },
	WEEKLY_HOLIDAY: { title: '근로기준법 제55조 제1항, 시행령 제30조', url: `${LAW}/근로기준법` },
	WEEKLY_HOLIDAY_HOURS: { title: '대법원 2022다291153', url: `${CASE}/(2022다291153)` },
	PUBLIC_HOLIDAY: { title: '근로기준법 제55조 제2항', url: `${LAW}/근로기준법` },
	PAID_LEAVE: { title: '근로기준법 제60조', url: `${LAW}/근로기준법` },
	EXEMPT_WORK: { title: '근로기준법 제63조', url: `${LAW}/근로기준법` },
	EXEMPT_OVERTIME: { title: '대법원 2009다51158', url: `${CASE}/(2009다51158)` },
	SMALL_WORKPLACE: { title: '근로기준법 시행령 별표 1', url: `${LAW}/근로기준법시행령` },
	MINIMUM_WAGE: { title: '최저임금법 제6조', url: `${LAW}/최저임금법` },
	SEVERANCE: { title: '근로자퇴직급여 보장법 제8조', url: `${LAW}/근로자퇴직급여보장법` },
	DEPARTURE_INSURANCE: { title: '외국인고용법 제13조', url: `${LAW}/외국인근로자의고용등에관한법률` },
} as const;

export type LegalBasisCode = keyof typeof LEGAL_BASIS;

export type WageItemType =
	| 'BASE_WAGE'
	| 'ALLOWANCE'
	| 'MIN_WAGE_SHORTFALL'
	| 'OVERTIME'
	| 'NIGHT'
	| 'HOLIDAY'
	| 'WEEKLY_HOLIDAY'
	| 'PUBLIC_HOLIDAY'
	| 'PAID_LEAVE'
	| 'SEVERANCE';

/** Every amount in a result is linked to at least one source. */
export const getLegalBasis = (type: WageItemType, policy: PayPolicy, wageType: WageType): LegalBasisCode[] => {
	const whyNoPremium: LegalBasisCode = policy.isExempt ? 'EXEMPT_WORK' : 'SMALL_WORKPLACE';
	switch (type) {
		case 'BASE_WAGE':
		case 'ALLOWANCE':
			return ['WAGE_PAYMENT'];
		case 'MIN_WAGE_SHORTFALL':
			return ['MINIMUM_WAGE'];
		case 'OVERTIME':
			if (policy.overtimePremium) return ['OVERTIME'];
			return policy.isExempt && wageType === 'MONTHLY' ? ['EXEMPT_WORK', 'EXEMPT_OVERTIME'] : [whyNoPremium];
		case 'HOLIDAY':
			return policy.holidayPremium ? ['HOLIDAY_WORK'] : [whyNoPremium];
		case 'NIGHT':
			return policy.nightPremium === 'REVIEW' ? ['NIGHT_WORK', 'EXEMPT_WORK'] : ['NIGHT_WORK'];
		case 'WEEKLY_HOLIDAY':
			return ['WEEKLY_HOLIDAY', 'WEEKLY_HOLIDAY_HOURS'];
		case 'PUBLIC_HOLIDAY':
			return ['PUBLIC_HOLIDAY'];
		case 'PAID_LEAVE':
			return ['PAID_LEAVE'];
		case 'SEVERANCE':
			return ['SEVERANCE'];
	}
};
