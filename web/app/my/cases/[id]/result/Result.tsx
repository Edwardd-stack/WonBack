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
import { ErrorNote, LinkCard, Loading, Page, Section } from '@/libs/components/ui';
import { monthOf, toKstDate } from '@/libs/date';
import { useFormat } from '@/libs/hooks/useFormat';
import { usePeriod } from '@/libs/hooks/usePeriod';
import { Breakdown } from './Breakdown';
import { Basis, Months, Summary } from './CalculationView';
import { Consult } from './Consult';
import { PaymentDialog } from './PaymentDialog';
import { Progress } from './Progress';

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
				<Consult found={found} />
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
