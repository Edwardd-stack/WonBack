'use client';
import { useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import { GET_DASHBOARD_STATS } from '@/apollo/admin/query';
import { ErrorNote, LinkCard, Loading, Page, Row, Section } from '@/libs/components/ui';

const NUMBERS = ['members', 'newMembers', 'openCases', 'activeConsultations', 'articles', 'aiRequests'] as const;

export const AdminHome = () => {
	const t = useTranslations('adminHome');
	const nav = useTranslations('nav');
	const { data, error, refetch } = useQuery(GET_DASHBOARD_STATS);
	const stats = data?.getDashboardStatsByAdmin;
	return (
		<Page title={t('title')}>
			<ErrorNote error={error} onRetry={refetch} />
			{!stats && !error && <Loading />}
			{stats && (
				<Section sx={{ pt: 1 }}>
					{stats.waitingAgents > 0 && (
						<LinkCard href="/admin/agents" icon="check" title={t('waitingAgents', { n: stats.waitingAgents })} />
					)}
					{NUMBERS.map((key) => (
						<Row key={key} label={t(key)}>
							{stats[key]}
						</Row>
					))}
				</Section>
			)}
			<Section divided>
				<LinkCard href="/admin/articles" icon="chat" title={nav('articles')} text={t('articlesText')} />
				<LinkCard href="/admin/rules" icon="calendar" title={nav('rules')} text={t('rulesText')} />
			</Section>
		</Page>
	);
};
