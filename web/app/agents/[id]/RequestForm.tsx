'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Button from '@mui/material/Button';
import { REQUEST_CONSULTATION } from '@/apollo/agent/mutation';
import { GET_MY_CONSULTATIONS } from '@/apollo/agent/query';
import { GET_MY_CASES } from '@/apollo/user/query';
import type { ConsentScope } from '@/gql/graphql';
import { Field, SelectField } from '@/libs/components/fields';
import { ScopePicker } from '@/libs/components/ScopePicker';
import { ErrorNote, Loading, Note, Section } from '@/libs/components/ui';
import { usePeriod } from '@/libs/hooks/usePeriod';

/** The worker decides what the specialist may see before anything is sent. */
export const RequestForm = ({ agentId, caseId }: { agentId: string; caseId?: string }) => {
	const t = useTranslations('consult');
	const cases = useTranslations('cases');
	const period = usePeriod();
	const router = useRouter();
	const { data, error } = useQuery(GET_MY_CASES, {
		variables: { input: { page: 1, limit: 50, direction: 'DESC', search: {} } },
	});
	const [chosen, setChosen] = useState(caseId);
	const [consentScopes, setScopes] = useState<ConsentScope[]>(['CASE_DETAIL']);
	const [consultationMessage, setMessage] = useState('');
	const [request, sending] = useMutation(REQUEST_CONSULTATION, { refetchQueries: [GET_MY_CONSULTATIONS] });

	const open = data?.getMyCases.list.filter(({ caseStatus }) => caseStatus === 'DRAFT' || caseStatus === 'SUBMITTED');
	const selected = open?.find(({ _id }) => _id === chosen) ?? open?.at(0);
	const send = async () => {
		if (!selected) return;
		const input = { caseId: selected._id, agentId, consentScopes, consultationMessage };
		const answer = await request({ variables: { input } });
		router.push(`/my/consultations/${answer.data?.requestConsultation._id}`);
	};
	return (
		<Section divided title={t('request')} sx={{ gap: 2.5 }}>
			<ErrorNote error={error} />
			{!open && !error && <Loading />}
			{open && !selected && (
				<>
					<Note>{t('needCase')}</Note>
					<Button variant="contained" href="/my/cases/new">
						{cases('newTitle')}
					</Button>
				</>
			)}
			{open && selected && (
				<>
					<SelectField
						label={t('case')}
						value={selected._id}
						onChange={setChosen}
						options={open.map((item) => ({ value: item._id, label: period(item) }))}
					/>
					<ScopePicker value={consentScopes} onChange={setScopes} />
					<Field
						label={t('message')}
						multiline
						minRows={3}
						value={consultationMessage}
						onChange={setMessage}
						helperText={t('messageHelp')}
						slotProps={{ htmlInput: { maxLength: 1000 } }}
					/>
					<ErrorNote error={sending.error} />
					<Button
						variant="contained"
						disabled={sending.loading || !consultationMessage.trim()}
						onClick={() => void send().catch(() => undefined)}
					>
						{t('agreeAndSend')}
					</Button>
				</>
			)}
		</Section>
	);
};
