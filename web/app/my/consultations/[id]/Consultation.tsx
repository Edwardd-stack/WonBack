'use client';
import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import {
	ACCEPT_CONSULTATION,
	CANCEL_CONSULTATION,
	FINISH_CONSULTATION,
	REJECT_CONSULTATION,
	REVOKE_CONSENT,
} from '@/apollo/agent/mutation';
import { GET_CONSULTATION, GET_MY_CONSULTATIONS } from '@/apollo/agent/query';
import { GET_CASE, GET_CASE_EVENTS } from '@/apollo/user/query';
import type { ConsentScope, ConsultationFieldsFragment } from '@/gql/graphql';
import { CaseSummaryCard } from '@/libs/components/CaseSummaryCard';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { ScopePicker, SCOPES } from '@/libs/components/ScopePicker';
import { ErrorNote, LinkCard, Loading, Note, Page, Row, Section, Tag } from '@/libs/components/ui';
import { useRole } from '@/libs/hooks/useRole';
import { Chat } from './Chat';
import { SharedCase } from './SharedCase';

const POLL = 30_000;

type Step = 'accept' | 'reject' | 'cancel' | 'revoke' | 'finish';

/** What each side can do now. The API refuses everything else. */
const stepsOf = ({ consultationStatus, requestedBy }: ConsultationFieldsFragment, isAgent: boolean): Step[] => {
	if (consultationStatus === 'REQUESTED') {
		return requestedBy === (isAgent ? 'AGENT' : 'USER') ? ['cancel'] : ['accept', 'reject'];
	}
	if (consultationStatus === 'ACCEPTED') return isAgent ? ['finish'] : ['finish', 'revoke'];
	return [];
};

const Steps = ({ found, isAgent }: { found: ConsultationFieldsFragment; isAgent: boolean }) => {
	const t = useTranslations('consult');
	const { _id: consultationId } = found;
	const [step, setStep] = useState<Step | null>(null);
	const [consentScopes, setScopes] = useState<ConsentScope[]>(['CASE_DETAIL']);
	const options = { refetchQueries: [GET_CONSULTATION, GET_MY_CONSULTATIONS, GET_CASE, GET_CASE_EVENTS] };
	const [accept, accepting] = useMutation(ACCEPT_CONSULTATION, options);
	const [reject, rejecting] = useMutation(REJECT_CONSULTATION, options);
	const [cancel, canceling] = useMutation(CANCEL_CONSULTATION, options);
	const [revoke, revoking] = useMutation(REVOKE_CONSENT, options);
	const [finish, finishing] = useMutation(FINISH_CONSULTATION, options);
	const all = [accepting, rejecting, canceling, revoking, finishing];
	const steps = stepsOf(found, isAgent);
	const choosesScopes = step === 'accept' && !isAgent;

	const variables = { consultationId };
	const run: Record<Step, () => Promise<unknown>> = {
		accept: () => accept({ variables: { input: { _id: consultationId, ...(!isAgent && { consentScopes }) } } }),
		reject: () => reject({ variables }),
		cancel: () => cancel({ variables }),
		revoke: () => revoke({ variables }),
		finish: () => finish({ variables }),
	};
	if (steps.length === 0) return null;
	return (
		<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
			{steps.map((name) => (
				<Button
					key={name}
					variant={name === 'accept' ? 'contained' : 'soft'}
					onClick={() => setStep(name)}
					sx={{ flex: 1 }}
				>
					{t(`step.${name}`)}
				</Button>
			))}
			{step && (
				<ConfirmDialog
					isOpen
					text={t(`ask.${step}`)}
					action={t(`step.${step}`)}
					isBusy={all.some(({ loading }) => loading)}
					onClose={() => setStep(null)}
					onConfirm={() =>
						void run[step]()
							.then(() => setStep(null))
							.catch(() => undefined)
					}
				>
					{choosesScopes && <ScopePicker value={consentScopes} onChange={setScopes} />}
					<ErrorNote error={all.find(({ error }) => error)?.error} />
				</ConfirmDialog>
			)}
		</Box>
	);
};

export const Consultation = ({ consultationId }: { consultationId: string }) => {
	const t = useTranslations('consult');
	const agents = useTranslations('agents');
	const role = useRole();
	const { data, error, refetch } = useQuery(GET_CONSULTATION, { variables: { consultationId }, pollInterval: POLL });
	const found = data?.getConsultation;
	if (!found || !role) {
		return (
			<Page back="/my/consultations" title={t('title')}>
				{error ? <ErrorNote error={error} onRetry={refetch} /> : <Loading />}
			</Page>
		);
	}
	const isAgent = role === 'AGENT';
	const isActive = found.consultationStatus === 'ACCEPTED';
	// A specialist loses the conversation together with the consent.
	const hasChat = isActive || (found.consultationStatus === 'FINISHED' && !found.consentRevokedAt);
	const isRevoked = Boolean(found.consentRevokedAt);
	return (
		<Page
			wide={hasChat}
			back="/my/consultations"
			title={isAgent ? (found.workerNick ?? t('anonymous')) : found.agentName}
		>
			<Box sx={{ display: 'grid', gridTemplateColumns: { md: hasChat ? '1fr 1fr' : '1fr' }, alignItems: 'start' }}>
				<Box sx={{ minWidth: 0 }}>
					<Section sx={{ pt: 1 }}>
						<Tag>{t(`status.${found.consultationStatus}`)}</Tag>
						{found.agentType && !isAgent && <Row label={agents('type')}>{agents(`types.${found.agentType}`)}</Row>}
						<Box
							sx={{ p: 2, borderRadius: 1, bgcolor: 'surface.soft', whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}
						>
							{found.consultationMessage}
						</Box>
						{isRevoked && <Note icon="lock">{t('revoked')}</Note>}
						<Steps found={found} isAgent={isAgent} />
					</Section>
					{found.consentScopes.length > 0 && (
						<Section divided title={t('shared')}>
							{SCOPES.map((scope) => (
								<Row key={scope} label={t(`scope.${scope}`)}>
									{t(found.consentScopes.includes(scope) && !isRevoked ? 'isShared' : 'notShared')}
								</Row>
							))}
							{!isAgent && isActive && <Note icon="lock">{t('viewsNote')}</Note>}
						</Section>
					)}
					{!isAgent && (
						<Section divided>
							<LinkCard href={`/my/cases/${found.caseId}/result`} icon="won" title={t('toCase')} />
						</Section>
					)}
					{isAgent && !isActive && found.caseSummary && (
						<Section divided title={t('summary')}>
							<CaseSummaryCard item={found.caseSummary} />
						</Section>
					)}
					{isAgent && isActive && <SharedCase consultation={found} />}
				</Box>
				{hasChat && <Chat consultation={found} isOpen={isActive} />}
			</Box>
		</Page>
	);
};
