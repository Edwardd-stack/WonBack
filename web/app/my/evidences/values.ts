import type { EvidenceDataInput, EvidenceType, EvidenceValuesFragment, WageType } from '@/gql/graphql';

export type ValueName = Exclude<keyof EvidenceValuesFragment, '__typename' | ' $fragmentName'>;
export type ValueForm = Record<ValueName, string>;

/** The values a document of this kind can hold. Other kinds have none. */
export const VALUES: Partial<Record<EvidenceType, readonly ValueName[]>> = {
	PAYSLIP: ['month', 'grossAmount', 'netAmount'],
	CONTRACT: ['wageType', 'wageAmount', 'weeklyHours', 'breakMinutes', 'payDay', 'startedAt'],
};

export const toForm = (
	names: readonly ValueName[],
	data: Partial<EvidenceValuesFragment> | null | undefined,
): ValueForm => Object.fromEntries(names.map((name) => [name, String(data?.[name] ?? '')])) as ValueForm;

const numberOf = (text: string | undefined) => (text ? Number(text) : null);

export const toData = (form: Partial<ValueForm>): EvidenceDataInput => ({
	month: form.month || null,
	grossAmount: numberOf(form.grossAmount),
	netAmount: numberOf(form.netAmount),
	wageType: (form.wageType || null) as WageType | null,
	wageAmount: numberOf(form.wageAmount),
	weeklyHours: numberOf(form.weeklyHours),
	breakMinutes: numberOf(form.breakMinutes),
	payDay: numberOf(form.payDay),
	startedAt: form.startedAt || null,
});
