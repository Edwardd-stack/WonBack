'use client';
import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { CALCULATE_WAGE } from '@/apollo/user/mutation';
import { GET_CASE, GET_CASE_EVENTS, GET_WAGE_CALCULATIONS } from '@/apollo/user/query';
import type { CaseFieldsFragment, WageCalculationFieldsFragment } from '@/gql/graphql';
import { Choice } from '@/libs/components/fields';
import type { IconName } from '@/libs/components/icons';
import { ErrorNote, LinkCard, Loading, Note, Page, Row, Section, Tag } from '@/libs/components/ui';
import { monthOf, toKstDate } from '@/libs/date';
import { useFormat } from '@/libs/hooks/useFormat';
import { usePeriod } from '@/libs/hooks/usePeriod';
import { getVerdict, type Scenario, type Verdict } from '../../result';
import { Breakdown } from './Breakdown';
import { PaymentDialog } from './PaymentDialog';
import { Progress } from './Progress';

const ICONS: Record<Verdict, IconName> = {
	same: 'same',
	more: 'different',
	different: 'different',
	unclear: 'question',
};

const AmountBar = ({
	label,
	amount,
	max,
	color,
	text,
}: Record<'label' | 'color' | 'text', string> & Record<'amount' | 'max', number>) => (
	<Box>
		<Row label={label}>{text}</Row>
		<Box aria-hidden sx={{ mt: 0.75, height: 12, borderRadius: '6px', bgcolor: 'surface.soft', overflow: 'hidden' }}>
			<Box sx={{ width: `${max ? (amount / max) * 100 : 0}%`, height: 1, borderRadius: '6px', bgcolor: color }} />
		</Box>
	</Box>
);

const Summary = ({ scenarios, scenario }: { scenarios: Scenario[]; scenario: Scenario }) => {
	const t = useTranslations('result');
	const { won } = useFormat();
	const { verdict, reasons } = getVerdict(scenarios);
	const { due, paid, difference, needsReview } = scenario.totals;
	const isPaymentKnown = scenario.months.some(({ paidAmount }) => typeof paidAmount === 'number');
	const max = Math.max(due, paid);
	return (
		<Section sx={{ pt: 1, gap: 2 }}>
			<Tag icon={ICONS[verdict]}>{t(verdict)}</Tag>
			<Typography variant="h2" component="p" sx={{ whiteSpace: 'pre-line', fontSize: 22 }}>
				{t(`${verdict}Title`)}
			</Typography>
			{difference > 0 && (
				<Typography sx={{ fontSize: 40, fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.04em' }}>
					{won(difference)}
				</Typography>
			)}
			<AmountBar label={t('due')} amount={due} max={max} color="work.regular" text={won(due)} />
			<AmountBar
				label={t('paid')}
				amount={paid}
				max={max}
				color="text.secondary"
				text={isPaymentKnown ? won(paid) : t('notEntered')}
			/>
			{reasons.includes('payment') && <Note icon="question">{t('unclearPayment')}</Note>}
			{reasons.includes('size') && <Note icon="question">{t('unclearSize')}</Note>}
			{needsReview > 0 && <Note icon="question">{t('unclearReview', { amount: won(needsReview) })}</Note>}
			<Note>{t('hint')}</Note>
		</Section>
	);
};

const Months = ({ scenario }: { scenario: Scenario }) => {
	const t = useTranslations('result');
	const cases = useTranslations('cases');
	const { won, month: monthName, date } = useFormat();
	const { months, severance, totals } = scenario;
	const settlements = [
		...months.map((item) => ({ ...item, name: monthName(item.month) })),
		...(severance ? [{ ...severance, name: cases('type.SEVERANCE') }] : []),
	];
	return (
		<Section divided title={t('byMonth')} sx={{ gap: 2.5 }}>
			{settlements.map(({ name, dueAmount, paidAmount, difference, dueAt, expireAt, isExpired }) => (
				<Box key={name} sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
					<Box sx={{ fontWeight: 700 }}>{name}</Box>
					<Row label={t('due')}>{won(dueAmount)}</Row>
					<Row label={t('paid')}>{typeof paidAmount === 'number' ? won(paidAmount) : t('notEntered')}</Row>
					{typeof difference === 'number' && (
						<Row label={t(difference < 0 ? 'more' : 'difference')}>{won(Math.abs(difference))}</Row>
					)}
					<Typography variant="body2" sx={{ color: 'text.secondary' }}>
						{t('dueAt', { date: date(dueAt) })}
						{typeof difference === 'number' &&
							difference > 0 &&
							` · ${t(isExpired ? 'expired' : 'expireAt', { date: date(expireAt) })}`}
					</Typography>
				</Box>
			))}
			{totals.estimatedInterest > 0 && (
				<Typography variant="body2" sx={{ color: 'text.secondary' }}>
					{t('interest', { amount: won(totals.estimatedInterest) })}
				</Typography>
			)}
		</Section>
	);
};

const Basis = ({ scenario }: { scenario: Scenario }) => {
	const t = useTranslations('result');
	const { date } = useFormat();
	const { warnings, assumptions } = scenario;
	return (
		<>
			{warnings.length > 0 && (
				<Section divided title={t('warnings')}>
					{warnings.map(({ code, dates }) => (
						<Box key={code}>
							{t(`warn.${code as 'OPEN_SHIFT'}`)}
							{dates.length > 0 && (
								<Box sx={{ fontSize: 14, color: 'text.secondary' }}>
									{t('days', { dates: dates.slice(0, 5).map(date).join(', ') + (dates.length > 5 ? ' …' : '') })}
								</Box>
							)}
						</Box>
					))}
				</Section>
			)}
			<Section divided title={t('assumptions')}>
				<Box component="ul" sx={{ m: 0, pl: 2.5, color: 'text.secondary', fontSize: 15, '& li + li': { mt: 0.75 } }}>
					{assumptions.map((code) => (
						<li key={code}>{t(`assume.${code as 'INTEREST_IS_ESTIMATE'}`)}</li>
					))}
				</Box>
			</Section>
		</>
	);
};

const Calculation = ({
	found,
	calculation,
}: {
	found: CaseFieldsFragment;
	calculation: WageCalculationFieldsFragment;
}) => {
	const t = useTranslations('result');
	const common = useTranslations('common');
	const place = useTranslations('workplace');
	const { date } = useFormat();
	const { calcScenarios: scenarios, calcVersion, createdAt } = calculation;
	const [index, setIndex] = useState('0');
	const [isPaying, setPaying] = useState(false);
	const scenario = scenarios[Number(index)] ?? scenarios[0];
	const isEditable = ['DRAFT', 'SUBMITTED', 'MATCHED'].includes(found.caseStatus);

	return (
		<Box sx={{ display: 'grid', gridTemplateColumns: { md: '1fr 1fr' }, gap: { md: 4 }, alignItems: 'start' }}>
			<Box>
				{scenarios.length > 1 && (
					<Section sx={{ pt: 1, pb: 0 }}>
						<Choice
							label={t('size')}
							value={index}
							onChange={setIndex}
							options={scenarios.map(({ assumedSize }, i) => ({
								value: String(i),
								label: assumedSize ? place(assumedSize) : '–',
							}))}
						/>
					</Section>
				)}
				<Summary scenarios={scenarios} scenario={scenario} />
				<Section sx={{ pt: 0 }}>
					{isEditable && (
						<Button variant="contained" onClick={() => setPaying(true)}>
							{t('editPaid')}
						</Button>
					)}
					<Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}>
						<Button variant="soft" href={`/my/evidences?case=${found._id}`}>
							{t('addFile')}
						</Button>
						<Button variant="soft" href={`/my/worklogs?month=${monthOf(found.casePeriodEnd)}`}>
							{t('logs')}
						</Button>
					</Box>
					<LinkCard
						href={`/my/cases/${found._id}/document`}
						icon="file"
						title={t('document')}
						text={t('documentText')}
					/>
				</Section>
				<Months scenario={scenario} />
			</Box>
			<Box>
				<Breakdown scenario={scenario} />
				<Basis scenario={scenario} />
				<Progress found={found} />
				<Typography variant="body2" sx={{ px: 3, pb: 3, color: 'text.secondary' }}>
					{t('version', { date: date(toKstDate(createdAt)), version: calcVersion })}
					<br />
					{common('notAdvice')}
				</Typography>
			</Box>
			{isPaying && <PaymentDialog found={found} onClose={() => setPaying(false)} />}
		</Box>
	);
};

export const Result = ({ caseId }: { caseId: string }) => {
	const t = useTranslations('result');
	const period = usePeriod();
	const detail = useQuery(GET_CASE, { variables: { caseId } });
	const history = useQuery(GET_WAGE_CALCULATIONS, { variables: { caseId } });
	const [calculate, calculating] = useMutation(CALCULATE_WAGE, {
		variables: { caseId },
		refetchQueries: [GET_CASE, GET_WAGE_CALCULATIONS, GET_CASE_EVENTS],
	});
	const error = detail.error ?? history.error;
	const found = detail.data?.getCase;
	const calculations = history.data?.getWageCalculations;
	if (error) {
		return (
			<Page back="/my/cases" title={t('breakdown')}>
				<ErrorNote error={error} onRetry={() => Promise.all([detail.refetch(), history.refetch()])} />
			</Page>
		);
	}
	if (!found || !calculations) return <Loading />;
	// Newest first.
	const latest = calculations.at(0);
	return (
		<Page wide back="/my/cases" title={t('title', { period: period(found) })}>
			{latest ? (
				<Calculation key={latest._id} found={found} calculation={latest} />
			) : (
				<Section>
					<Typography>{t('notYet')}</Typography>
					<ErrorNote error={calculating.error} />
					<Button
						variant="contained"
						disabled={calculating.loading}
						onClick={() => void calculate().catch(() => undefined)}
					>
						{t('recalculate')}
					</Button>
				</Section>
			)}
		</Page>
	);
};
