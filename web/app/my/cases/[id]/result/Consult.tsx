'use client';
import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Button from '@mui/material/Button';
import { SUBMIT_CASE, WITHDRAW_CASE } from '@/apollo/agent/mutation';
import { GET_MY_CONSULTATIONS } from '@/apollo/agent/query';
import { GET_CASE_EVENTS, GET_MY_CASES } from '@/apollo/user/query';
import type { CaseFieldsFragment } from '@/gql/graphql';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { ErrorNote, LinkCard, Note, Section } from '@/libs/components/ui';

/** Two ways to a specialist: ask one, or let all of them see the anonymous summary. */
export const Consult = ({ found }: { found: CaseFieldsFragment }) => {
	const t = useTranslations('consult');
	const agents = useTranslations('agents');
	const { _id: caseId, caseStatus } = found;
	const { data } = useQuery(GET_MY_CONSULTATIONS, {
		variables: { input: { page: 1, limit: 20, direction: 'DESC', search: { caseId } } },
	});
	const options = {
		variables: { caseId },
		refetchQueries: [GET_CASE_EVENTS, GET_MY_CASES, GET_MY_CONSULTATIONS],
	};
	const [submit, submitting] = useMutation(SUBMIT_CASE, options);
	const [withdraw, withdrawing] = useMutation(WITHDRAW_CASE, options);
	const [isAsking, setAsking] = useState(false);
	const list = data?.getMyConsultations.list ?? [];
	const isOpen = caseStatus === 'DRAFT' || caseStatus === 'SUBMITTED';
	if (!isOpen && list.length === 0) return null;

	return (
		<Section divided title={t('title')}>
			{list.map((item) => (
				<LinkCard
					key={item._id}
					href={`/my/consultations/${item._id}`}
					icon="chat"
					title={item.agentName}
					text={t(`status.${item.consultationStatus}`)}
				/>
			))}
			{isOpen && (
				<LinkCard href={`/agents?case=${caseId}`} icon="people" title={agents('title')} text={t('findText')} />
			)}
			{caseStatus === 'DRAFT' && (
				<Button variant="soft" onClick={() => setAsking(true)}>
					{t('open')}
				</Button>
			)}
			{caseStatus === 'SUBMITTED' && (
				<>
					<Note icon="people">{t('isOpen')}</Note>
					<Button variant="soft" disabled={withdrawing.loading} onClick={() => void withdraw().catch(() => undefined)}>
						{t('withdraw')}
					</Button>
				</>
			)}
			<ErrorNote error={withdrawing.error} />
			<ConfirmDialog
				isOpen={isAsking}
				text={t('openAsk')}
				action={t('open')}
				isBusy={submitting.loading}
				onClose={() => setAsking(false)}
				onConfirm={() =>
					void submit()
						.then(() => setAsking(false))
						.catch(() => undefined)
				}
			>
				{t('openText')}
				<ErrorNote error={submitting.error} />
			</ConfirmDialog>
		</Section>
	);
};
