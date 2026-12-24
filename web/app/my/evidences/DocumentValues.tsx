'use client';
import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import { CONFIRM_EVIDENCE_DATA, EXTRACT_EVIDENCE } from '@/apollo/user/mutation';
import type { EvidenceFieldsFragment, EvidenceValuesFragment, WageType } from '@/gql/graphql';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { Field, NumberField, SelectField } from '@/libs/components/fields';
import { ErrorNote, Note, Row } from '@/libs/components/ui';
import { formatDate, type MonthString } from '@/libs/date';
import { useAiConsent } from '@/libs/hooks/useAiConsent';
import { groupDigits, useFormat } from '@/libs/hooks/useFormat';
import { toData, toForm, VALUES, type ValueForm, type ValueName } from './values';

const WAGE_TYPES: WageType[] = ['HOURLY', 'DAILY', 'MONTHLY'];

const ValueInput = ({
	name,
	value,
	onChange,
	helperText,
}: {
	name: ValueName;
	value: string;
	onChange: (value: string) => void;
	helperText?: string;
}) => {
	const t = useTranslations('ai');
	const place = useTranslations('workplace');
	const props = { label: t(`field.${name}`), value, onChange, helperText };
	switch (name) {
		case 'month':
			return <Field {...props} type="month" />;
		case 'startedAt':
			return <Field {...props} type="date" />;
		case 'wageType':
			return <SelectField {...props} options={WAGE_TYPES.map((type) => ({ value: type, label: place(type) }))} />;
		case 'weeklyHours':
			return <Field {...props} type="number" slotProps={{ htmlInput: { min: 1, max: 40, step: 0.5 } }} />;
		default:
			return <NumberField {...props} />;
	}
};

/** The suggested or earlier values next to each other, to be compared with the document. */
const ValueDialog = ({
	evidence,
	names,
	isFromAi,
	onClose,
}: {
	evidence: EvidenceFieldsFragment;
	names: readonly ValueName[];
	isFromAi: boolean;
	onClose: () => void;
}) => {
	const t = useTranslations('ai');
	const suggested = isFromAi ? evidence.aiData : evidence.confirmedData;
	const [form, setForm] = useState<ValueForm>(() => toForm(names, suggested));
	const [confirm, { loading, error }] = useMutation(CONFIRM_EVIDENCE_DATA);
	return (
		<ConfirmDialog
			isOpen
			text={t('checkTitle')}
			action={t('confirm')}
			isBusy={loading}
			onClose={onClose}
			onConfirm={() =>
				void confirm({ variables: { input: { _id: evidence._id, data: toData(form) } } })
					.then(onClose)
					.catch(() => undefined)
			}
		>
			{isFromAi && <Note>{t('checkText')}</Note>}
			{names.map((name) => (
				<ValueInput
					key={name}
					name={name}
					value={form[name]}
					onChange={(value) => setForm({ ...form, [name]: value })}
					helperText={isFromAi && !form[name] ? t('missing') : undefined}
				/>
			))}
			<ErrorNote error={error} />
		</ConfirmDialog>
	);
};

const useValueText = () => {
	const place = useTranslations('workplace');
	const { won, month } = useFormat();
	return (name: ValueName, data: EvidenceValuesFragment): string => {
		const value = data[name];
		if (value === null || value === undefined) return '–';
		if (name === 'month') return month(value as MonthString);
		if (name === 'startedAt') return formatDate(String(value));
		if (name === 'wageType') return place(value as WageType);
		return name.endsWith('Amount') ? won(Number(value)) : groupDigits(Number(value));
	};
};

/** The values of a contract or payslip: read by the AI or entered by hand, and used only after the worker confirms. */
export const DocumentValues = ({ evidence }: { evidence: EvidenceFieldsFragment }) => {
	const t = useTranslations('ai');
	const textOf = useValueText();
	const [open, setOpen] = useState<'ai' | 'hand' | null>(null);
	const { withConsent, consentDialog } = useAiConsent();
	const [extract, { loading, error }] = useMutation(EXTRACT_EVIDENCE, { variables: { evidenceId: evidence._id } });
	const names = VALUES[evidence.evidenceType];
	if (!names) return null;

	const read = () =>
		void extract()
			.then(() => setOpen('ai'))
			.catch(() => undefined);
	const { confirmedData } = evidence;
	return (
		<Box
			sx={{ mt: 1, p: 2, borderRadius: 1, bgcolor: 'surface.soft', display: 'flex', flexDirection: 'column', gap: 1 }}
		>
			{confirmedData && (
				<>
					<Box sx={{ fontWeight: 700, fontSize: 15 }}>{t('confirmed')}</Box>
					{names.map((name) => (
						<Row key={name} label={t(`field.${name}`)}>
							{textOf(name, confirmedData)}
						</Row>
					))}
					{evidence.evidenceType === 'CONTRACT' && (
						<Link href={`/my/workplaces/${evidence.workplaceId}`}>{t('toWorkplace')}</Link>
					)}
				</>
			)}
			<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
				<Button
					size="small"
					variant="outlined"
					disabled={loading}
					onClick={() => void withConsent(read).catch(() => undefined)}
				>
					{t(loading ? 'reading' : 'read')}
				</Button>
				<Button size="small" variant="text" onClick={() => setOpen('hand')}>
					{t(confirmedData ? 'edit' : 'byHand')}
				</Button>
			</Box>
			<ErrorNote error={error} />
			{consentDialog}
			{open && <ValueDialog evidence={evidence} names={names} isFromAi={open === 'ai'} onClose={() => setOpen(null)} />}
		</Box>
	);
};
