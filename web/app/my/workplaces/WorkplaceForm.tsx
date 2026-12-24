'use client';
import { useState, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { CREATE_WORKPLACE, UPDATE_WORKPLACE } from '@/apollo/user/mutation';
import { GET_MY_WORKPLACES, GET_WAGE_RULES } from '@/apollo/user/query';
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
import { Check, Choice, Field, MultiChoice, NumberField, SelectField } from '@/libs/components/fields';
import { ErrorNote, Note, Page, Section } from '@/libs/components/ui';
import { useFormat } from '@/libs/hooks/useFormat';
import { useToday } from '@/libs/hooks/useToday';
import { enumValues } from '@/libs/enums';
import { emptyWorkplace, toForm, toInput, type WorkplaceForm as Form } from './workplace-form';

const WAGE_TYPES: WageType[] = ['HOURLY', 'DAILY', 'MONTHLY'];
const SIZES: WorkplaceSize[] = ['UNDER_5', 'FROM_5_TO_29', 'OVER_30', 'UNKNOWN'];

type Known = 'yes' | 'no' | 'unknown';

/** Yes, no, or "I am not sure", which the API stores as null. */
const KnownChoice = ({
	value,
	onChange,
	...props
}: {
	label: ReactNode;
	help?: ReactNode;
	value: boolean | null;
	onChange: (value: boolean | null) => void;
}) => {
	const t = useTranslations('common');
	const answer = value === null ? 'unknown' : value ? 'yes' : 'no';
	return (
		<Choice<Known>
			{...props}
			value={answer}
			onChange={(next) => onChange(next === 'unknown' ? null : next === 'yes')}
			options={(['yes', 'no', 'unknown'] as const).map((option) => ({ value: option, label: t(option) }))}
		/>
	);
};

const Pair = ({ children }: { children: ReactNode }) => (
	<Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>{children}</Box>
);

export const WorkplaceForm = ({ saved }: { saved?: WorkplaceFieldsFragment }) => {
	const t = useTranslations('workplace');
	const common = useTranslations('common');
	const weekday = useTranslations('weekday');
	const region = useTranslations('region');
	const industry = useTranslations('industry');
	const { won } = useFormat();
	const today = useToday();
	const router = useRouter();

	const [step, setStep] = useState<1 | 2>(1);
	const [form, setForm] = useState<Form>(() => (saved ? toForm(saved) : emptyWorkplace));
	const [sizeChangedAt, setSizeChangedAt] = useState(today);
	const set =
		<K extends keyof Form>(key: K) =>
		(value: Form[K]) =>
			setForm((current) => ({ ...current, [key]: value }));

	const { data: rules } = useQuery(GET_WAGE_RULES);
	const rule = rules?.getWageRules.findLast(({ effectiveFrom }) => effectiveFrom <= today);

	const options = { refetchQueries: [GET_MY_WORKPLACES], awaitRefetchQueries: true };
	const [create, creating] = useMutation(CREATE_WORKPLACE, options);
	const [update, updating] = useMutation(UPDATE_WORKPLACE, options);

	const isSizeChanged = saved !== undefined && saved.workplaceSize !== form.workplaceSize;

	const save = async () => {
		const input: WorkplaceInput = toInput(form);
		if (!saved) {
			await create({ variables: { input } });
			router.push('/my');
			return;
		}
		const change = isSizeChanged && saved.workplaceSize !== 'UNKNOWN' && { workplaceSizeChangedAt: sizeChangedAt };
		await update({ variables: { input: { _id: saved._id, ...input, ...change } } });
		router.push('/my/workplaces');
	};

	const submit = (event: FormEvent) => {
		event.preventDefault();
		if (step === 1) {
			setStep(2);
			window.scrollTo(0, 0);
			return;
		}
		save().catch(() => undefined);
	};

	const first = (
		<>
			<Section sx={{ gap: 2.5, pt: 1 }}>
				<Field
					label={t('name')}
					required
					value={form.workplaceName}
					onChange={set('workplaceName')}
					slotProps={{ htmlInput: { maxLength: 100 } }}
				/>
				<Choice
					label={t('wageType')}
					value={form.wageType}
					onChange={set('wageType')}
					options={WAGE_TYPES.map((value) => ({ value, label: t(value) }))}
				/>
				<NumberField
					label={t('amount')}
					required
					unit={t('won')}
					value={form.wageAmount}
					onChange={set('wageAmount')}
					helperText={rule && t('minWage', { year: rule.effectiveFrom.slice(0, 4), amount: won(rule.minHourlyWage) })}
				/>
				<MultiChoice<Weekday>
					label={t('workDays')}
					value={form.workDays}
					onChange={set('workDays')}
					options={enumValues.weekday.map((value) => ({ value, label: weekday(value) }))}
				/>
				<Pair>
					<Field
						label={t('weeklyHours')}
						required
						type="number"
						unit={t('hoursUnit')}
						value={form.weeklyHours}
						onChange={set('weeklyHours')}
						helperText={t('weeklyHoursHelp')}
						slotProps={{ htmlInput: { min: 0.5, max: 40, step: 0.5, inputMode: 'decimal' } }}
					/>
					<NumberField
						label={t('break')}
						required
						maxLength={3}
						unit={t('minutesUnit')}
						value={form.breakMinutes}
						onChange={set('breakMinutes')}
					/>
				</Pair>
				<Pair>
					<Field
						label={t('payDay')}
						required
						type="number"
						unit={t('payDayUnit')}
						value={form.payDay}
						onChange={set('payDay')}
						slotProps={{ htmlInput: { min: 1, max: 31, inputMode: 'numeric' } }}
					/>
					<SelectField
						label={t('payMonth')}
						value={form.payMonth}
						onChange={set('payMonth')}
						options={[
							{ value: 'next', label: t('nextMonth') },
							{ value: 'same', label: t('sameMonth') },
							{ value: 'unknown', label: common('unknown') },
						]}
					/>
				</Pair>
				<Pair>
					<Field
						label={t('startedAt')}
						required
						type="date"
						value={form.startedAt}
						onChange={set('startedAt')}
						slotProps={{ htmlInput: { max: form.endedAt || undefined } }}
					/>
					<Field
						label={t('endedAt')}
						type="date"
						value={form.endedAt}
						onChange={set('endedAt')}
						helperText={t('endedAtHelp')}
						slotProps={{ htmlInput: { min: form.startedAt || undefined } }}
					/>
				</Pair>
			</Section>
			<Section divided sx={{ gap: 2 }}>
				<Choice
					label={t('size')}
					columns={2}
					value={form.workplaceSize}
					onChange={set('workplaceSize')}
					options={SIZES.map((value) => ({ value, label: t(value as 'UNDER_5') }))}
				/>
				{isSizeChanged && saved.workplaceSize !== 'UNKNOWN' && (
					<Field
						label={t('sizeChangedAt')}
						type="date"
						required
						value={sizeChangedAt}
						onChange={setSizeChangedAt}
						helperText={t('sizeChangedAtHelp')}
						slotProps={{ htmlInput: { min: saved.startedAt, max: today } }}
					/>
				)}
				<Note icon="question">
					<Typography variant="h3" sx={{ color: 'text.primary' }}>
						{t('whySize')}
					</Typography>
					{t('whySizeText')}
				</Note>
			</Section>
		</>
	);

	const second = (
		<>
			<Section sx={{ gap: 2.5, pt: 1 }}>
				<Pair>
					<SelectField<Region>
						label={t('region')}
						required
						value={form.workplaceRegion}
						onChange={set('workplaceRegion')}
						options={enumValues.region.map((value) => ({ value, label: region(value) }))}
					/>
					<SelectField<Industry>
						label={t('industry')}
						required
						value={form.workplaceIndustry}
						onChange={set('workplaceIndustry')}
						options={enumValues.industry.map((value) => ({ value, label: industry(value) }))}
					/>
				</Pair>
				<SelectField<ExemptType>
					label={t('exempt')}
					value={form.workplaceExemptType}
					onChange={set('workplaceExemptType')}
					options={enumValues.exemptType.map((value) => ({ value, label: t(`exemptType.${value}`) }))}
					helperText={t('exemptHelp')}
				/>
				<SelectField<Weekday | 'unknown'>
					label={t('weeklyHoliday')}
					value={form.weeklyHolidayDay}
					onChange={set('weeklyHolidayDay')}
					options={[
						...enumValues.weekday.map((value) => ({ value, label: weekday(value) })),
						{ value: 'unknown' as const, label: common('unknown') },
					]}
					helperText={t('weeklyHolidayHelp')}
				/>
				<KnownChoice
					label={t('includesHoliday')}
					help={t('includesHolidayHelp')}
					value={form.wageIncludesWeeklyHoliday}
					onChange={set('wageIncludesWeeklyHoliday')}
				/>
			</Section>
			<Section divided sx={{ gap: 2.5 }}>
				<Choice<'yes' | 'no'>
					label={t('hasContract')}
					value={form.hasContract ? 'yes' : 'no'}
					onChange={(value) => set('hasContract')(value === 'yes')}
					options={(['yes', 'no'] as const).map((value) => ({ value, label: common(value) }))}
				/>
				<Pair>
					<NumberField
						label={t('contractMonths')}
						maxLength={3}
						unit={t('monthsUnit')}
						value={form.contractMonths}
						onChange={set('contractMonths')}
						helperText={common('optional')}
					/>
					<NumberField
						label={t('probation')}
						maxLength={2}
						unit={t('monthsUnit')}
						value={form.probationMonths}
						onChange={set('probationMonths')}
						helperText={t('probationHelp')}
					/>
				</Pair>
				<KnownChoice
					label={t('simpleLabor')}
					help={t('simpleLaborHelp')}
					value={form.isSimpleLabor}
					onChange={set('isSimpleLabor')}
				/>
				<KnownChoice label={t('overtimeClause')} value={form.overtimeClause} onChange={set('overtimeClause')} />
				<KnownChoice
					label={t('insurance')}
					help={t('insuranceHelp')}
					value={form.hasDepartureInsurance}
					onChange={set('hasDepartureInsurance')}
				/>
			</Section>
			<Section divided title={t('allowances')} sx={{ gap: 2 }}>
				{form.wageAllowances.map((allowance, index) => {
					const change = (part: Partial<typeof allowance>) =>
						set('wageAllowances')(form.wageAllowances.map((item, i) => (i === index ? { ...item, ...part } : item)));
					return (
						// Rows have no identity of their own and are only added and removed.
						// oxlint-disable-next-line react/no-array-index-key
						<Box key={index} sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
							<Pair>
								<Field
									label={t('allowanceName')}
									required
									value={allowance.name}
									onChange={(name) => change({ name })}
								/>
								<NumberField
									label={t('allowanceAmount')}
									required
									unit={t('won')}
									value={allowance.amount}
									onChange={(amount) => change({ amount })}
								/>
							</Pair>
							<Check
								checked={allowance.isOrdinary}
								onChange={(isOrdinary) => change({ isOrdinary })}
								label={t('allowanceOrdinary')}
							/>
							<Button
								size="small"
								variant="text"
								sx={{ alignSelf: 'flex-end' }}
								onClick={() => set('wageAllowances')(form.wageAllowances.filter((_, i) => i !== index))}
							>
								{common('remove')}
							</Button>
						</Box>
					);
				})}
				<Button
					size="small"
					variant="soft"
					disabled={form.wageAllowances.length >= 20}
					onClick={() => set('wageAllowances')([...form.wageAllowances, { name: '', amount: '', isOrdinary: true }])}
				>
					{t('addAllowance')}
				</Button>
			</Section>
			<Section divided title={t('employer')} sx={{ gap: 2.5 }}>
				<Typography variant="body2" sx={{ color: 'text.secondary' }}>
					{common('optional')} · {t('employerHelp')}
				</Typography>
				<Field label={t('employerName')} value={form.employerName} onChange={set('employerName')} />
				<Field label={t('employerPhone')} type="tel" value={form.employerPhone} onChange={set('employerPhone')} />
				<Field label={t('address')} value={form.workplaceAddress} onChange={set('workplaceAddress')} />
			</Section>
		</>
	);

	return (
		<Page title={t(saved ? 'edit' : 'new')} back={saved ? '/my/workplaces' : '/my'}>
			<Box sx={{ px: 3, pb: 2 }}>
				<LinearProgress
					variant="determinate"
					value={step * 50}
					aria-hidden
					sx={{ height: 6, borderRadius: 0.85, bgcolor: 'divider', mb: 1 }}
				/>
				<Typography variant="body2" sx={{ color: 'text.secondary' }}>
					{t('step', { n: step, name: t(step === 1 ? 'step1' : 'step2') })}
				</Typography>
			</Box>
			<Box component="form" onSubmit={submit}>
				{step === 1 ? first : second}
				<Section sx={{ pt: 1 }}>
					<ErrorNote error={creating.error ?? updating.error} />
					<Box sx={{ display: 'flex', gap: 1.25 }}>
						{step === 2 && (
							<Button variant="soft" onClick={() => setStep(1)} sx={{ flex: 1 }}>
								{common('back')}
							</Button>
						)}
						<Button
							type="submit"
							variant="contained"
							disabled={form.workDays.length === 0 || creating.loading || updating.loading}
							sx={{ flex: 2 }}
						>
							{common(step === 1 ? 'next' : 'save')}
						</Button>
					</Box>
				</Section>
			</Box>
		</Page>
	);
};
