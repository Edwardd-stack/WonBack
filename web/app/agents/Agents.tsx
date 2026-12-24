'use client';
import { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import { GET_AGENTS } from '@/apollo/agent/query';
import type { AgentsSearch } from '@/gql/graphql';
import { Check } from '@/libs/components/fields';
import { Filter, PAGE_SIZE, Pager } from '@/libs/components/list';
import { ErrorNote, LinkCard, Loading, Note, Page, Section } from '@/libs/components/ui';
import { enumValues } from '@/libs/enums';
import { useRole } from '@/libs/hooks/useRole';

export const Agents = ({ isLoggedIn, caseId }: { isLoggedIn: boolean; caseId?: string }) => {
	const t = useTranslations('agents');
	const admin = useTranslations('admin');
	const lang = useTranslations('lang');
	const region = useTranslations('region');
	const cases = useTranslations('cases');
	const isWorker = useRole(!isLoggedIn) === 'USER';
	const [search, setSearch] = useState<AgentsSearch>({});
	const [page, setPage] = useState(1);
	const { data, previousData, error, refetch } = useQuery(GET_AGENTS, {
		variables: { input: { page, limit: PAGE_SIZE, search } },
	});
	const found = (data ?? previousData)?.getAgents;
	const total = found?.metaCounter[0]?.total ?? 0;
	const change = (fields: AgentsSearch) => {
		setSearch({ ...search, ...fields });
		setPage(1);
	};
	return (
		<Page title={t('title')} back={caseId && `/my/cases/${caseId}/result`}>
			<Section sx={{ pt: 1 }}>
				<Note icon="check">{t('verifiedNote')}</Note>
				<Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
					<Filter
						label={t('language')}
						value={search.agentLanguage ?? undefined}
						onChange={(agentLanguage) => change({ agentLanguage })}
						options={enumValues.language.map((value) => ({ value, label: lang(value) }))}
					/>
					<Filter
						label={t('regions')}
						value={search.agentRegion ?? undefined}
						onChange={(agentRegion) => change({ agentRegion })}
						options={enumValues.region.map((value) => ({ value, label: region(value) }))}
					/>
					<Filter
						label={t('caseTypes')}
						value={search.agentCaseType ?? undefined}
						onChange={(agentCaseType) => change({ agentCaseType })}
						options={enumValues.caseType.map((value) => ({ value, label: cases(`type.${value}`) }))}
					/>
					<Filter
						label={t('type')}
						value={search.agentType ?? undefined}
						onChange={(agentType) => change({ agentType })}
						options={enumValues.agentType.map((value) => ({ value, label: t(`types.${value}`) }))}
					/>
				</Box>
				{isWorker && (
					<Check
						checked={search.isLiked === true}
						onChange={(checked) => change({ isLiked: checked || undefined })}
						label={t('onlySaved')}
					/>
				)}
			</Section>
			<Section divided title={found && admin('total', { n: total })}>
				<ErrorNote error={error} onRetry={refetch} />
				{!found && !error && <Loading />}
				{found?.list.length === 0 && <Note>{t('none')}</Note>}
				{found?.list.map((agent) => (
					<LinkCard
						key={agent._id}
						href={`/agents/${agent.memberId}${caseId ? `?case=${caseId}` : ''}`}
						icon="user"
						title={agent.agentName}
						text={
							<>
								{t(`types.${agent.agentType}`)} · {agent.agentOrganization}
								<br />
								{agent.agentLanguages.map((value) => lang(value)).join(', ')}
							</>
						}
					/>
				))}
				<Pager page={page} total={total} onChange={setPage} />
			</Section>
		</Page>
	);
};
