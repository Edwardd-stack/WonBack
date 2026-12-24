'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { LIKE_CASE, PROPOSE_CONSULTATION } from '@/apollo/agent/mutation';
import { GET_MY_CONSULTATIONS, GET_OPEN_CASES } from '@/apollo/agent/query';
import type { OpenCasesSearch } from '@/gql/graphql';
import { CaseSummaryCard } from '@/libs/components/CaseSummaryCard';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { Check, Field } from '@/libs/components/fields';
import { Filter, PAGE_SIZE, Pager } from '@/libs/components/list';
import { ErrorNote, Loading, Note, Page, Section } from '@/libs/components/ui';
import { enumValues } from '@/libs/enums';

const Offer = ({ caseId, onClose }: { caseId: string; onClose: () => void }) => {
	const t = useTranslations('consult');
	const router = useRouter();
	const [consultationMessage, setMessage] = useState('');
	const [propose, sending] = useMutation(PROPOSE_CONSULTATION, { refetchQueries: [GET_MY_CONSULTATIONS] });
	const send = async () => {
		const { data } = await propose({ variables: { input: { caseId, consultationMessage } } });
		router.push(`/my/consultations/${data?.proposeConsultation._id}`);
	};
	return (
		<ConfirmDialog
			isOpen
			text={t('offer')}
			action={t('send')}
			isBusy={sending.loading || !consultationMessage.trim()}
			onClose={onClose}
			onConfirm={() => void send().catch(() => undefined)}
		>
			<Field
				label={t('message')}
				multiline
				minRows={3}
				value={consultationMessage}
				onChange={setMessage}
				helperText={t('offerHelp')}
				slotProps={{ htmlInput: { maxLength: 1000 } }}
			/>
			<ErrorNote error={sending.error} />
		</ConfirmDialog>
	);
};

export const OpenCases = () => {
	const t = useTranslations('agents');
	const consult = useTranslations('consult');
	const admin = useTranslations('admin');
	const place = useTranslations('workplace');
	const region = useTranslations('region');
	const industry = useTranslations('industry');
	const lang = useTranslations('lang');
	const cases = useTranslations('cases');
	const [search, setSearch] = useState<OpenCasesSearch>({});
	const [page, setPage] = useState(1);
	const [offered, setOffered] = useState<string | null>(null);
	const { data, previousData, error, refetch } = useQuery(GET_OPEN_CASES, {
		variables: { input: { page, limit: PAGE_SIZE, direction: 'DESC', search } },
	});
	const [like, liking] = useMutation(LIKE_CASE, { refetchQueries: [GET_OPEN_CASES] });
	const found = (data ?? previousData)?.getOpenCases;
	const total = found?.metaCounter[0]?.total ?? 0;
	const change = (fields: OpenCasesSearch) => {
		setSearch({ ...search, ...fields });
		setPage(1);
	};
	return (
		<Page title={t('openCases')}>
			<Section sx={{ pt: 1 }}>
				<Note icon="lock">{t('openCasesNote')}</Note>
				<Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
					<Filter
						label={place('region')}
						value={search.caseRegion ?? undefined}
						onChange={(caseRegion) => change({ caseRegion })}
						options={enumValues.region.map((value) => ({ value, label: region(value) }))}
					/>
					<Filter
						label={place('industry')}
						value={search.caseIndustry ?? undefined}
						onChange={(caseIndustry) => change({ caseIndustry })}
						options={enumValues.industry.map((value) => ({ value, label: industry(value) }))}
					/>
					<Filter
						label={t('caseTypes')}
						value={search.caseType ?? undefined}
						onChange={(caseType) => change({ caseType })}
						options={enumValues.caseType.map((value) => ({ value, label: cases(`type.${value}`) }))}
					/>
					<Filter
						label={t('language')}
						value={search.caseLanguage ?? undefined}
						onChange={(caseLanguage) => change({ caseLanguage })}
						options={enumValues.language.map((value) => ({ value, label: lang(value) }))}
					/>
				</Box>
				<Check
					checked={search.isLiked === true}
					onChange={(checked) => change({ isLiked: checked || undefined })}
					label={t('onlySaved')}
				/>
			</Section>
			<Section divided title={found && admin('total', { n: total })}>
				<ErrorNote error={error ?? liking.error} onRetry={error && refetch} />
				{!found && !error && <Loading />}
				{found?.list.length === 0 && <Note>{t('noOpenCases')}</Note>}
				{found?.list.map((item) => (
					<CaseSummaryCard key={item._id} item={item}>
						<Box>
							<Button
								size="small"
								variant="text"
								aria-pressed={item.meLiked === true}
								disabled={liking.loading}
								onClick={() => void like({ variables: { caseId: item._id } }).catch(() => undefined)}
							>
								{t(item.meLiked ? 'saved' : 'save')}
							</Button>
							<Button size="small" variant="text" onClick={() => setOffered(item._id)}>
								{consult('offer')}
							</Button>
						</Box>
					</CaseSummaryCard>
				))}
				<Pager page={page} total={total} onChange={setPage} />
			</Section>
			{offered && <Offer caseId={offered} onClose={() => setOffered(null)} />}
		</Page>
	);
};
