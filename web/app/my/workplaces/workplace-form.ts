import type {
	ExemptType,
	Industry,
	Region,
	WageType,
	Weekday,
	WorkplaceFieldsFragment,
	WorkplaceInput,
	WorkplaceSize,
} from '@/gql/graphql';

/** What the fields hold while the worker is typing: numbers are text, and "I am not sure" is a choice. */
export interface WorkplaceForm {
	workplaceName: string;
	workplaceAddress: string;
	workplaceRegion: Region | '';
	workplaceIndustry: Industry | '';
	workplaceSize: WorkplaceSize;
	workplaceExemptType: ExemptType;
	employerName: string;
	employerPhone: string;
	wageType: WageType;
	wageAmount: string;
	wageAllowances: { name: string; amount: string; isOrdinary: boolean }[];
	wageIncludesWeeklyHoliday: boolean | null;
	weeklyHours: string;
	workDays: Weekday[];
	weeklyHolidayDay: Weekday | 'unknown';
	payDay: string;
	payMonth: 'same' | 'next' | 'unknown';
	breakMinutes: string;
	hasContract: boolean;
	contractMonths: string;
	probationMonths: string;
	overtimeClause: boolean | null;
	isSimpleLabor: boolean | null;
	hasDepartureInsurance: boolean | null;
	startedAt: string;
	endedAt: string;
}

export const emptyWorkplace: WorkplaceForm = {
	workplaceName: '',
	workplaceAddress: '',
	workplaceRegion: '',
	workplaceIndustry: '',
	workplaceSize: 'UNKNOWN',
	workplaceExemptType: 'NONE',
	employerName: '',
	employerPhone: '',
	wageType: 'HOURLY',
	wageAmount: '',
	wageAllowances: [],
	wageIncludesWeeklyHoliday: null,
	weeklyHours: '40',
	workDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
	weeklyHolidayDay: 'SUN',
	payDay: '10',
	payMonth: 'next',
	breakMinutes: '60',
	hasContract: true,
	contractMonths: '',
	probationMonths: '0',
	overtimeClause: null,
	isSimpleLabor: null,
	hasDepartureInsurance: null,
	startedAt: '',
	endedAt: '',
};

const textOf = (value: number | null | undefined) => (value === null || value === undefined ? '' : String(value));
const numberOf = (text: string) => (text === '' ? null : Number(text));
const orNull = (text: string) => text.trim() || null;

export const toForm = (saved: WorkplaceFieldsFragment): WorkplaceForm => ({
	workplaceName: saved.workplaceName,
	workplaceAddress: saved.workplaceAddress ?? '',
	workplaceRegion: saved.workplaceRegion,
	workplaceIndustry: saved.workplaceIndustry,
	workplaceSize: saved.workplaceSize,
	workplaceExemptType: saved.workplaceExemptType,
	employerName: saved.employerName ?? '',
	employerPhone: saved.employerPhone ?? '',
	wageType: saved.wageType,
	wageAmount: String(saved.wageAmount),
	wageAllowances: saved.wageAllowances.map(({ name, amount, isOrdinary }) => ({
		name,
		amount: String(amount),
		isOrdinary,
	})),
	wageIncludesWeeklyHoliday: saved.wageIncludesWeeklyHoliday ?? null,
	weeklyHours: String(saved.weeklyHours),
	workDays: saved.workDays,
	weeklyHolidayDay: saved.weeklyHolidayDay ?? 'unknown',
	payDay: String(saved.payDay),
	payMonth: saved.payMonthOffset === 0 ? 'same' : saved.payMonthOffset === 1 ? 'next' : 'unknown',
	breakMinutes: String(saved.breakMinutes),
	hasContract: saved.hasContract,
	contractMonths: textOf(saved.contractMonths),
	probationMonths: textOf(saved.probationMonths),
	overtimeClause: saved.overtimeClause ?? null,
	isSimpleLabor: saved.isSimpleLabor ?? null,
	hasDepartureInsurance: saved.hasDepartureInsurance ?? null,
	startedAt: saved.startedAt,
	endedAt: saved.endedAt ?? '',
});

export const toInput = (form: WorkplaceForm): WorkplaceInput => {
	const { workplaceRegion, workplaceIndustry, payMonth, ...rest } = form;
	// Both are required fields of the form.
	if (!workplaceRegion || !workplaceIndustry) throw new Error('Region and industry are required');
	return {
		...rest,
		workplaceRegion,
		workplaceIndustry,
		workplaceName: form.workplaceName.trim(),
		workplaceAddress: orNull(form.workplaceAddress),
		employerName: orNull(form.employerName),
		employerPhone: orNull(form.employerPhone),
		wageAmount: Number(form.wageAmount),
		wageAllowances: form.wageAllowances.map(({ name, amount, isOrdinary }) => ({
			name: name.trim(),
			amount: Number(amount),
			isOrdinary,
		})),
		weeklyHours: Number(form.weeklyHours),
		weeklyHolidayDay: form.weeklyHolidayDay === 'unknown' ? null : form.weeklyHolidayDay,
		payDay: Number(form.payDay),
		payMonthOffset: payMonth === 'same' ? 0 : payMonth === 'next' ? 1 : null,
		breakMinutes: Number(form.breakMinutes),
		contractMonths: numberOf(form.contractMonths),
		probationMonths: numberOf(form.probationMonths),
		endedAt: form.endedAt || null,
	};
};
