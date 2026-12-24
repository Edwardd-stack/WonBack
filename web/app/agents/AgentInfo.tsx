'use client';
import { useMutation } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { LIKE_AGENT } from '@/apollo/agent/mutation';
import { GET_AGENTS } from '@/apollo/agent/query';
import type { AgentFieldsFragment } from '@/gql/graphql';
import { Row } from '@/libs/components/ui';

export const SaveButton = ({ agent }: { agent: AgentFieldsFragment }) => {
	const t = useTranslations('agents');
	const [toggle, { loading }] = useMutation(LIKE_AGENT, { refetchQueries: [GET_AGENTS] });
	const isSaved = agent.meLiked === true;
	return (
		<Button
			size="small"
			variant="text"
			aria-pressed={isSaved}
			disabled={loading}
			onClick={() => void toggle({ variables: { agentId: agent.memberId } }).catch(() => undefined)}
		>
			{t(isSaved ? 'saved' : 'save')}
		</Button>
	);
};

export const AgentInfo = ({
	agent,
}: {
	agent: Pick<AgentFieldsFragment, 'agentLanguages' | 'agentRegions' | 'agentCaseTypes' | 'agentIntro'>;
}) => {
	const t = useTranslations('agents');
	const lang = useTranslations('lang');
	const region = useTranslations('region');
	const cases = useTranslations('cases');
	return (
		<>
			<Row label={t('languages')}>{agent.agentLanguages.map((value) => lang(value)).join(', ')}</Row>
			<Row label={t('regions')}>{agent.agentRegions.map((value) => region(value)).join(', ')}</Row>
			<Row label={t('caseTypes')}>{agent.agentCaseTypes.map((value) => cases(`type.${value}`)).join(', ')}</Row>
			<Box sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{agent.agentIntro}</Box>
		</>
	);
};
