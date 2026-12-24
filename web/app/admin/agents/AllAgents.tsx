'use client';
import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { VERIFY_AGENT } from '@/apollo/admin/mutation';
import { GET_ALL_AGENTS } from '@/apollo/admin/query';
import type { AgentStatus, GetAllAgentProfilesByAdminQuery } from '@/gql/graphql';
import { AgentInfo } from '@/app/agents/AgentInfo';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { Field } from '@/libs/components/fields';
import { Filter, PAGE_SIZE, Pager } from '@/libs/components/list';
import { ErrorNote, Loading, Note, Page, Row, Section, Tag } from '@/libs/components/ui';
import { enumValues } from '@/libs/enums';

type Profile = GetAllAgentProfilesByAdminQuery['getAllAgentProfilesByAdmin']['list'][number];
type Decision = Exclude<AgentStatus, 'PENDING'>;

const DECISIONS: Record<AgentStatus, Decision[]> = {
	PENDING: ['VERIFIED', 'REJECTED'],
	VERIFIED: ['SUSPENDED'],
	REJECTED: ['VERIFIED'],
	SUSPENDED: ['VERIFIED'],
};

const DecisionDialog = ({
	profile,
	decision,
	onClose,
}: {
	profile: Profile;
	decision: Decision;
	onClose: () => void;
}) => {
	const t = useTranslations('agents');
	const [reason, setReason] = useState('');
	const [verify, verifying] = useMutation(VERIFY_AGENT, { refetchQueries: [GET_ALL_AGENTS] });
	const needsReason = decision !== 'VERIFIED';
	const { _id, agentVersion, agentName } = profile;
	return (
		<ConfirmDialog
			isOpen
			text={t(`decideAsk.${decision}`, { name: agentName })}
			action={t(`decide.${decision}`)}
			isBusy={verifying.loading || (needsReason && !reason.trim())}
			onClose={onClose}
			onConfirm={() =>
				void verify({
					variables: {
						input: { _id, agentVersion, agentStatus: decision, agentStatusReason: needsReason ? reason : null },
					},
				})
					.then(onClose)
					.catch(() => undefined)
			}
		>
			{needsReason && (
				<Field
					label={t('reason')}
					multiline
					minRows={2}
					value={reason}
					onChange={setReason}
					helperText={t('reasonHelp')}
					slotProps={{ htmlInput: { maxLength: 300 } }}
				/>
			)}
			<ErrorNote error={verifying.error} />
		</ConfirmDialog>
	);
};

export const AllAgents = () => {
	const t = useTranslations('agents');
	const nav = useTranslations('nav');
	const admin = useTranslations('admin');
	const [agentStatus, setStatus] = useState<AgentStatus | undefined>('PENDING');
	const [page, setPage] = useState(1);
	const [asked, setAsked] = useState<{ profile: Profile; decision: Decision } | null>(null);
	const { data, previousData, error, refetch } = useQuery(GET_ALL_AGENTS, {
		variables: { input: { page, limit: PAGE_SIZE, search: { agentStatus } } },
	});
	const found = (data ?? previousData)?.getAllAgentProfilesByAdmin;
	const total = found?.metaCounter[0]?.total ?? 0;
	return (
		<Page title={nav('agents')}>
			<Section sx={{ pt: 1 }}>
				<Note>{t('adminNote')}</Note>
				<Filter
					label={admin('status')}
					value={agentStatus}
					onChange={(value) => {
						setStatus(value);
						setPage(1);
					}}
					options={enumValues.agentStatus.map((value) => ({ value, label: t(`status.${value}`) }))}
				/>
			</Section>
			<Section divided title={found && admin('total', { n: total })}>
				<ErrorNote error={error} onRetry={refetch} />
				{!found && !error && <Loading />}
				{found?.list.map((profile) => (
					<Box
						component="article"
						key={profile._id}
						sx={{ bgcolor: 'surface.soft', borderRadius: 1, p: 2, display: 'grid', gap: 1 }}
					>
						<Box sx={{ fontWeight: 700 }}>{profile.agentName}</Box>
						<Tag>{t(`status.${profile.agentStatus}`)}</Tag>
						<Row label={t('type')}>{t(`types.${profile.agentType}`)}</Row>
						<Row label={t('organization')}>{profile.agentOrganization}</Row>
						<Row label={t('license')}>{profile.agentLicenseNo}</Row>
						<AgentInfo agent={profile} />
						{profile.agentStatusReason && <Row label={t('reason')}>{profile.agentStatusReason}</Row>}
						<Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
							{DECISIONS[profile.agentStatus].map((decision) => (
								<Button key={decision} size="small" variant="text" onClick={() => setAsked({ profile, decision })}>
									{t(`decide.${decision}`)}
								</Button>
							))}
						</Box>
					</Box>
				))}
				<Pager page={page} total={total} onChange={setPage} />
			</Section>
			{asked && <DecisionDialog {...asked} onClose={() => setAsked(null)} />}
		</Page>
	);
};
