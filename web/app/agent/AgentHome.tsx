'use client';
import { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Button from '@mui/material/Button';
import { GET_MY_AGENT_PROFILE } from '@/apollo/agent/query';
import { ErrorNote, LinkCard, Loading, Note, Page, Row, Section, Tag } from '@/libs/components/ui';
import { AgentInfo } from '../agents/AgentInfo';
import { ProfileForm } from './ProfileForm';

export const AgentHome = () => {
	const t = useTranslations('agents');
	const consult = useTranslations('consult');
	const common = useTranslations('common');
	const [isEditing, setEditing] = useState(false);
	const { data, error, refetch } = useQuery(GET_MY_AGENT_PROFILE);
	if (error) {
		return (
			<Page title={t('myProfile')}>
				<ErrorNote error={error} onRetry={refetch} />
			</Page>
		);
	}
	if (!data) return <Loading />;
	const profile = data.getMyAgentProfile;
	if (!profile || isEditing) return <ProfileForm profile={profile ?? null} onDone={() => setEditing(false)} />;
	const { agentStatus, agentStatusReason } = profile;
	return (
		<Page title={profile.agentName}>
			<Section sx={{ pt: 1 }}>
				<Tag icon={agentStatus === 'VERIFIED' ? 'check' : 'info'}>{t(`status.${agentStatus}`)}</Tag>
				<Note>{t(`statusText.${agentStatus}`)}</Note>
				{agentStatusReason && <Row label={t('reason')}>{agentStatusReason}</Row>}
				{agentStatus === 'VERIFIED' && (
					<>
						<LinkCard href="/agent/cases" icon="won" title={t('openCases')} text={t('openCasesText')} />
						<LinkCard href="/my/consultations" icon="chat" title={consult('title')} />
					</>
				)}
			</Section>
			<Section
				divided
				title={t('myProfile')}
				action={
					<Button size="small" variant="text" onClick={() => setEditing(true)}>
						{common('edit')}
					</Button>
				}
			>
				<Row label={t('type')}>{t(`types.${profile.agentType}`)}</Row>
				<Row label={t('organization')}>{profile.agentOrganization}</Row>
				<Row label={t('license')}>{profile.agentLicenseNo}</Row>
				<AgentInfo agent={profile} />
			</Section>
		</Page>
	);
};
