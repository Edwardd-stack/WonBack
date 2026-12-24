'use client';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { IconName } from '@/libs/components/icons';
import { Note, Row, Section, Tag } from '@/libs/components/ui';
import { useFormat } from '@/libs/hooks/useFormat';
import { getVerdict, type Scenario, type Verdict } from '../../result';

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

export const Summary = ({ scenarios, scenario }: { scenarios: Scenario[]; scenario: Scenario }) => {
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

export const Months = ({ scenario }: { scenario: Scenario }) => {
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

export const Basis = ({ scenario }: { scenario: Scenario }) => {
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
