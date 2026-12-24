'use client';
import { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import { GET_MY_CONSULTATIONS } from '@/apollo/agent/query';
import type { ConsultationStatus } from '@/gql/graphql';
import { Filter, PAGE_SIZE, Pager } from '@/libs/components/list';
import { Empty, ErrorNote, LinkCard, Loading, Page, Section, Tag } from '@/libs/components/ui';
import { enumValues } from '@/libs/enums';
import { useRole } from '@/libs/hooks/useRole';

export const Consultations = () => {
	const t = useTranslations('consult');
	const admin = useTranslations('admin');
	const agents = useTranslations('agents');
	const cases = useTranslations('cases');
	const isAgent = useRole() === 'AGENT';
	const [consultationStatus, setStatus] = useState<ConsultationStatus>();
	const [page, setPage] = useState(1);
	const { data, previousData, error, refetch } = useQuery(GET_MY_CONSULTATIONS, {
		variables: { input: { page, limit: PAGE_SIZE, direction: 'DESC', search: { consultationStatus } } },
	});
	const found = (data ?? previousData)?.getMyConsultations;
	if (!found && !error) return <Loading />;
	if (found?.list.length === 0 && !consultationStatus) {
		return (
			<Page title={t('title')}>
				<Empty
					title={t('none')}
					text={t(isAgent ? 'noneAgent' : 'noneText')}
					href={isAgent ? '/agent/cases' : '/agents'}
					action={isAgent ? agents('openCases') : agents('title')}
				/>
			</Page>
		);
	}
	return (
		<Page title={t('title')}>
			<Section sx={{ pt: 1 }}>
				<Filter
					label={admin('status')}
					value={consultationStatus}
					onChange={(value) => {
						setStatus(value);
						setPage(1);
					}}
					options={enumValues.consultationStatus.map((value) => ({ value, label: t(`status.${value}`) }))}
				/>
				<ErrorNote error={error} onRetry={refetch} />
				{found?.list.map((item) => (
					<LinkCard
						key={item._id}
						href={`/my/consultations/${item._id}`}
						title={isAgent ? (item.workerNick ?? t('anonymous')) : item.agentName}
						text={
							<>
								<Box>{item.caseSummary?.caseTypes.map((type) => cases(`type.${type}`)).join(' · ')}</Box>
								<Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
									<Tag>{t(`status.${item.consultationStatus}`)}</Tag>
									{item.unreadMessages > 0 && <Tag icon="chat">{t('unread', { n: item.unreadMessages })}</Tag>}
								</Box>
							</>
						}
					/>
				))}
				<Pager page={page} total={found?.metaCounter[0]?.total ?? 0} onChange={setPage} />
				{!isAgent && <LinkCard href="/agents" icon="people" title={agents('title')} />}
			</Section>
		</Page>
	);
};
