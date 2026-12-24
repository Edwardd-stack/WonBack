'use client';
import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { CLOSE_CASE_BY_ADMIN } from '@/apollo/admin/mutation';
import { GET_ALL_CASES } from '@/apollo/admin/query';
import type { CaseStatus, Industry, Region } from '@/gql/graphql';
import { CaseSummaryCard } from '@/libs/components/CaseSummaryCard';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { Filter, PAGE_SIZE, Pager } from '@/libs/components/list';
import { ErrorNote, Loading, Note, Page, Section } from '@/libs/components/ui';
import { enumValues } from '@/libs/enums';

interface Search {
	caseStatus?: CaseStatus;
	caseRegion?: Region;
	caseIndustry?: Industry;
}

export const AllCases = () => {
	const t = useTranslations('admin');
	const nav = useTranslations('nav');
	const cases = useTranslations('cases');
	const place = useTranslations('workplace');
	const region = useTranslations('region');
	const industry = useTranslations('industry');
	const [search, setSearch] = useState<Search>({});
	const [page, setPage] = useState(1);
	const [closed, setClosed] = useState<string | null>(null);
	const [close, closing] = useMutation(CLOSE_CASE_BY_ADMIN, { refetchQueries: [GET_ALL_CASES] });
	const { data, previousData, error, refetch } = useQuery(GET_ALL_CASES, {
		variables: { input: { page, limit: PAGE_SIZE, direction: 'DESC', search } },
	});
	const found = (data ?? previousData)?.getAllCasesByAdmin;
	const change = (fields: Search) => {
		setSearch({ ...search, ...fields });
		setPage(1);
	};
	return (
		<Page title={nav('cases')}>
			<Section sx={{ pt: 1 }}>
				<Note icon="lock">{t('anonymous')}</Note>
				<Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1.5 }}>
					<Filter
						label={t('status')}
						value={search.caseStatus}
						onChange={(caseStatus) => change({ caseStatus })}
						options={enumValues.caseStatus.map((value) => ({ value, label: cases(`status.${value}`) }))}
					/>
					<Filter
						label={place('region')}
						value={search.caseRegion}
						onChange={(caseRegion) => change({ caseRegion })}
						options={enumValues.region.map((value) => ({ value, label: region(value) }))}
					/>
					<Filter
						label={place('industry')}
						value={search.caseIndustry}
						onChange={(caseIndustry) => change({ caseIndustry })}
						options={enumValues.industry.map((value) => ({ value, label: industry(value) }))}
					/>
				</Box>
			</Section>
			<Section divided title={found && t('total', { n: found.metaCounter[0]?.total ?? 0 })}>
				<ErrorNote error={error} onRetry={refetch} />
				{!found && !error && <Loading />}
				{found?.list.map((item) => (
					<CaseSummaryCard key={item._id} item={item}>
						{item.caseStatus === 'SUBMITTED' && (
							<Button size="small" variant="text" onClick={() => setClosed(item._id)}>
								{t('closeCase')}
							</Button>
						)}
					</CaseSummaryCard>
				))}
				<Pager page={page} total={found?.metaCounter[0]?.total ?? 0} onChange={setPage} />
			</Section>
			<ConfirmDialog
				isOpen={closed !== null}
				text={t('closeCaseAsk')}
				action={t('closeCase')}
				isBusy={closing.loading}
				onClose={() => setClosed(null)}
				onConfirm={() =>
					void close({ variables: { caseId: closed ?? '' } })
						.then(() => setClosed(null))
						.catch(() => undefined)
				}
			>
				<ErrorNote error={closing.error} />
			</ConfirmDialog>
		</Page>
	);
};
