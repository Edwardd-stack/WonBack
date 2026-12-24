'use client';
import { useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { GET_MY_CASES } from '@/apollo/user/query';
import { Empty, ErrorNote, LinkCard, Loading, Page, Section, Tag } from '@/libs/components/ui';
import { useFormat } from '@/libs/hooks/useFormat';
import { usePeriod } from '@/libs/hooks/usePeriod';
import { useWorkplace } from '@/libs/hooks/useWorkplace';

export const Cases = () => {
	const t = useTranslations('cases');
	const result = useTranslations('result');
	const { won } = useFormat();
	const period = usePeriod();
	const { workplaces } = useWorkplace();
	const { data, error, refetch } = useQuery(GET_MY_CASES, {
		variables: { input: { page: 1, limit: 50, direction: 'DESC', search: {} } },
	});
	if (!data && !error) return <Loading />;
	const list = data?.getMyCases.list ?? [];
	return (
		<Page title={t('title')}>
			{error && <ErrorNote error={error} onRetry={refetch} />}
			{data && list.length === 0 && (
				<Empty title={t('none')} text={t('noneText')} href="/my/cases/new" action={t('newTitle')} />
			)}
			{list.length > 0 && (
				<Section sx={{ pt: 1 }}>
					{list.map((item) => {
						const place = workplaces.find(({ _id }) => _id === item.workplaceId)?.workplaceName;
						const amount =
							item.caseCalcAmount === null || item.caseCalcAmount === undefined
								? null
								: item.caseCalcAmount > 0
									? `${result('difference')} ${won(item.caseCalcAmount)}`
									: result('same');
						return (
							<LinkCard
								key={item._id}
								href={`/my/cases/${item._id}/result`}
								title={period(item)}
								text={
									<>
										<Box>{[place, amount].filter(Boolean).join(' · ')}</Box>
										<Box sx={{ mt: 1 }}>
											<Tag>{t(`status.${item.caseStatus}`)}</Tag>
										</Box>
									</>
								}
							/>
						);
					})}
					<Button href="/my/cases/new" variant="contained" sx={{ mt: 1 }}>
						{t('new')}
					</Button>
				</Section>
			)}
		</Page>
	);
};
