'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@apollo/client/react';
import { useLocale, useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { CALCULATE_WAGE, CREATE_CASE } from '@/apollo/user/mutation';
import { GET_MY_CASES } from '@/apollo/user/query';
import type { CaseType, Language, WorkplaceFieldsFragment } from '@/gql/graphql';
import { Field, MultiChoice, NumberField, SelectField } from '@/libs/components/fields';
import { Empty, ErrorNote, Loading, Page, Section } from '@/libs/components/ui';
import { WorkplacePicker } from '@/libs/components/WorkplacePicker';
import { addMonths, firstDay, lastDay, monthOf, monthsBetween, type MonthString } from '@/libs/date';
import { enumValues } from '@/libs/enums';
import { useFormat } from '@/libs/hooks/useFormat';
import { useToday } from '@/libs/hooks/useToday';
import { useWorkplace } from '@/libs/hooks/useWorkplace';

const CaseForm = ({ workplace }: { workplace: WorkplaceFieldsFragment }) => {
	const t = useTranslations('cases');
	const place = useTranslations('workplace');
	const common = useTranslations('common');
	const caseLanguage = useLocale().toUpperCase() as Language;
	const { month: monthName } = useFormat();
	const router = useRouter();
	const today = useToday();

	// The API takes whole months that are over. The last month ends with the employment.
	const { startedAt, endedAt } = workplace;
	const lastFinished = endedAt && endedAt < today ? monthOf(endedAt) : addMonths(monthOf(today), -1);
	const months = monthsBetween(monthOf(startedAt), lastFinished);

	const [from, setFrom] = useState<MonthString>(lastFinished);
	const [to, setTo] = useState<MonthString>(lastFinished);
	const [caseTypes, setTypes] = useState<CaseType[]>(['BASE_WAGE', 'OVERTIME', 'NIGHT', 'WEEKLY_HOLIDAY']);
	const [payments, setPayments] = useState<Record<MonthString, string>>({});
	const [severance, setSeverance] = useState('');
	const [caseDesc, setDesc] = useState('');
	const [create, creating] = useMutation(CREATE_CASE, { refetchQueries: [GET_MY_CASES] });
	const [calculate, calculating] = useMutation(CALCULATE_WAGE);
	const isBusy = creating.loading || calculating.loading;

	if (months.length === 0) return <Section>{t('noMonth')}</Section>;
	const chosen = monthsBetween(from, to);

	const save = async () => {
		const { data } = await create({
			variables: {
				input: {
					workplaceId: workplace._id,
					caseTypes,
					caseLanguage,
					// Never before the first or after the last day of work.
					casePeriodStart: from === monthOf(startedAt) ? startedAt : firstDay(from),
					casePeriodEnd: endedAt && to === monthOf(endedAt) ? endedAt : lastDay(to),
					caseReportedAmount: 0,
					casePayments: chosen.flatMap((month) =>
						payments[month] ? [{ month, amount: Number(payments[month]) }] : [],
					),
					caseSeverancePaid: severance ? Number(severance) : null,
					caseDesc: caseDesc.trim() || null,
				},
			},
		});
		if (!data) return;
		const { _id: caseId } = data.createCase;
		// The check is saved already: if this fails, the result page offers to calculate again.
		await calculate({ variables: { caseId } }).catch(() => undefined);
		router.push(`/my/cases/${caseId}/result`);
	};
	const submit = (event: FormEvent) => {
		event.preventDefault();
		save().catch(() => undefined);
	};
	const options = (list: MonthString[]) => list.map((value) => ({ value, label: monthName(value) }));

	return (
		<Box component="form" onSubmit={submit}>
			<Section sx={{ pt: 1, gap: 2.5 }}>
				<Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
					<SelectField
						label={t('from')}
						value={from}
						onChange={(value) => {
							setFrom(value);
							if (value > to) setTo(value);
						}}
						options={options(months.toReversed())}
					/>
					<SelectField
						label={t('to')}
						value={to}
						onChange={setTo}
						options={options(months.filter((month) => month >= from).toReversed())}
					/>
				</Box>
			</Section>
			<Section divided title={t('received')} sx={{ gap: 2 }}>
				<Typography variant="body2" sx={{ color: 'text.secondary' }}>
					{t('receivedHelp')}
				</Typography>
				{chosen.map((month) => (
					<NumberField
						key={month}
						label={monthName(month)}
						unit={place('won')}
						value={payments[month] ?? ''}
						onChange={(value) => setPayments({ ...payments, [month]: value })}
					/>
				))}
			</Section>
			<Section divided sx={{ gap: 2.5 }}>
				<MultiChoice
					label={t('items')}
					columns={2}
					value={caseTypes}
					onChange={setTypes}
					options={enumValues.caseType.map((value) => ({ value, label: t(`type.${value}`) }))}
					help={t('itemsHelp')}
				/>
				{caseTypes.includes('SEVERANCE') && (
					<NumberField
						label={t('severancePaid')}
						unit={place('won')}
						value={severance}
						onChange={setSeverance}
						helperText={t('receivedHelp')}
					/>
				)}
				<Field
					label={`${t('desc')} (${common('optional')})`}
					multiline
					minRows={2}
					value={caseDesc}
					onChange={setDesc}
					slotProps={{ htmlInput: { maxLength: 1000 } }}
				/>
				<ErrorNote error={creating.error} />
				<Button type="submit" variant="contained" disabled={caseTypes.length === 0 || isBusy}>
					{t('calculate')}
				</Button>
			</Section>
		</Box>
	);
};

export const NewCase = () => {
	const t = useTranslations('cases');
	const dash = useTranslations('dash');
	const places = useWorkplace();
	const { workplace, isLoading, error, refetch } = places;
	if (isLoading) return <Loading />;
	return (
		<Page title={t('newTitle')} back="/my/cases">
			{error && <ErrorNote error={error} onRetry={refetch} />}
			{!error && !workplace && (
				<Empty
					title={dash('emptyTitle')}
					text={dash('emptyText')}
					href="/my/workplaces/new"
					action={dash('addWorkplace')}
				/>
			)}
			<WorkplacePicker {...places} />
			{workplace && <CaseForm key={workplace._id} workplace={workplace} />}
		</Page>
	);
};
