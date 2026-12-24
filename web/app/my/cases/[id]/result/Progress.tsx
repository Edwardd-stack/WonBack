'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { CLOSE_CASE, MARK_CASE_FILED, REMOVE_CASE, RESOLVE_CASE } from '@/apollo/user/mutation';
import { GET_CASE_EVENTS, GET_MY_CASES, GET_MY_PROFILE } from '@/apollo/user/query';
import type { CaseFieldsFragment, CaseStatus } from '@/gql/graphql';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { Field, NumberField } from '@/libs/components/fields';
import { ErrorNote, Row, Section, Tag } from '@/libs/components/ui';
import { toKstDate } from '@/libs/date';
import { useFormat } from '@/libs/hooks/useFormat';
import { useToday } from '@/libs/hooks/useToday';

type Step = 'filed' | 'resolved' | 'close' | 'remove';

/** The steps the worker can take from each status. The API refuses every other one. */
const STEPS: Record<CaseStatus, Step[]> = {
	DRAFT: ['filed', 'remove'],
	SUBMITTED: ['close'],
	MATCHED: ['filed', 'close'],
	FILED: ['resolved', 'close'],
	RESOLVED: [],
	CLOSED: [],
	DELETE: [],
};

export const Progress = ({ found }: { found: CaseFieldsFragment }) => {
	const t = useTranslations('progress');
	const cases = useTranslations('cases');
	const common = useTranslations('common');
	const place = useTranslations('workplace');
	const { date, won } = useFormat();
	const router = useRouter();
	const today = useToday();
	const { _id: caseId, caseStatus, filedAt, caseSettledAmount } = found;
	const [step, setStep] = useState<Step | null>(null);
	const [filedOn, setFiledOn] = useState(today);
	const [settled, setSettled] = useState('');
	const { data } = useQuery(GET_CASE_EVENTS, {
		variables: { input: { page: 1, limit: 50, direction: 'DESC', search: { caseId } } },
	});

	const me = useQuery(GET_MY_PROFILE).data?.getMyProfile._id;
	// Only a view by somebody else says something to the worker.
	const events = data?.getCaseEvents.list.filter(
		({ eventType, actorId }) =>
			!(eventType === 'CASE_VIEWED' || eventType === 'EVIDENCE_VIEWED') || (me !== undefined && actorId !== me),
	);

	const options = { refetchQueries: [GET_CASE_EVENTS, GET_MY_CASES] };
	const [markFiled, filing] = useMutation(MARK_CASE_FILED, options);
	const [resolve, resolving] = useMutation(RESOLVE_CASE, options);
	const [close, closing] = useMutation(CLOSE_CASE, options);
	const [remove, removing] = useMutation(REMOVE_CASE, { refetchQueries: [GET_MY_CASES] });
	const all = [filing, resolving, closing, removing];

	const run: Record<Step, () => Promise<unknown>> = {
		filed: () => markFiled({ variables: { input: { _id: caseId, filedAt: filedOn } } }),
		resolved: () => resolve({ variables: { input: { _id: caseId, caseSettledAmount: Number(settled) } } }),
		close: () => close({ variables: { caseId } }),
		remove: async () => {
			await remove({ variables: { caseId } });
			router.replace('/my/cases');
		},
	};
	const label = { filed: t('filed'), resolved: t('resolved'), close: t('close'), remove: common('remove') };
	const question = { filed: t('filed'), resolved: t('resolved'), close: t('closeAsk'), remove: t('removeAsk') };
	const statusName = (status: CaseStatus | null | undefined) => (status ? cases(`status.${status}`) : '');

	return (
		<Section divided title={t('title')}>
			<Tag>{statusName(caseStatus)}</Tag>
			{filedAt && <Typography>{t('filedOn', { date: date(filedAt) })}</Typography>}
			{caseSettledAmount !== null && caseSettledAmount !== undefined && (
				<Typography>{t('settledOn', { amount: won(caseSettledAmount) })}</Typography>
			)}
			<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
				{STEPS[caseStatus].map((name) => (
					<Button key={name} size="small" variant="soft" onClick={() => setStep(name)}>
						{label[name]}
					</Button>
				))}
			</Box>
			<Typography variant="h2" component="h3" sx={{ fontSize: 16, mt: 1 }}>
				{t('history')}
			</Typography>
			{events?.map(({ _id, eventType, fromStatus, toStatus, createdAt }) => (
				<Row
					key={_id}
					label={
						eventType === 'STATUS_CHANGED' && !fromStatus
							? t('created')
							: eventType === 'STATUS_CHANGED'
								? t('event.STATUS_CHANGED', { from: statusName(fromStatus), to: statusName(toStatus) })
								: t(`event.${eventType}`)
					}
				>
					{date(toKstDate(createdAt))}
				</Row>
			))}
			{step && (
				<ConfirmDialog
					isOpen
					text={question[step]}
					action={step === 'remove' ? common('remove') : common('confirm')}
					isBusy={all.some(({ loading }) => loading) || (step === 'resolved' && !settled) || !filedOn}
					onClose={() => setStep(null)}
					onConfirm={() =>
						void run[step]()
							.then(() => setStep(null))
							.catch(() => undefined)
					}
				>
					{step === 'filed' && (
						<Field
							label={t('filedAt')}
							type="date"
							value={filedOn}
							onChange={setFiledOn}
							slotProps={{ htmlInput: { max: today } }}
						/>
					)}
					{step === 'resolved' && (
						<NumberField label={t('settled')} unit={place('won')} value={settled} onChange={setSettled} />
					)}
					<ErrorNote error={all.find(({ error }) => error)?.error} />
				</ConfirmDialog>
			)}
		</Section>
	);
};
