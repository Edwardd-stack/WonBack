'use client';
import { useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Button from '@mui/material/Button';
import { GET_AGENT } from '@/apollo/agent/query';
import { ErrorNote, Loading, Page, Section, Tag } from '@/libs/components/ui';
import { useRole } from '@/libs/hooks/useRole';
import { AgentInfo, SaveButton } from '../AgentInfo';
import { RequestForm } from './RequestForm';

export const Agent = ({ agentId, isLoggedIn, caseId }: { agentId: string; isLoggedIn: boolean; caseId?: string }) => {
	const t = useTranslations('agents');
	const role = useRole(!isLoggedIn);
	const { data, error, refetch } = useQuery(GET_AGENT, { variables: { agentId } });
	const agent = data?.getAgent;
	const back = caseId ? `/agents?case=${caseId}` : '/agents';
	if (!agent) {
		return (
			<Page back={back} title={t('title')}>
				{error ? <ErrorNote error={error} onRetry={refetch} /> : <Loading />}
			</Page>
		);
	}
	return (
		<Page back={back} title={agent.agentName}>
			<Section
				sx={{ pt: 1 }}
				title={`${t(`types.${agent.agentType}`)} · ${agent.agentOrganization}`}
				action={role === 'USER' && <SaveButton agent={agent} />}
			>
				<Tag icon="check">{t('verified')}</Tag>
				<AgentInfo agent={agent} />
			</Section>
			{role === 'USER' && <RequestForm agentId={agentId} caseId={caseId} />}
			{!isLoggedIn && (
				<Section divided>
					<Button
						variant="contained"
						href={`/account/join?mode=login&next=${encodeURIComponent(`/agents/${agentId}`)}`}
					>
						{t('loginToAsk')}
					</Button>
				</Section>
			)}
		</Page>
	);
};
