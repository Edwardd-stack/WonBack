'use client';
import { useState } from 'react';
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { REVIEW_PETITION } from '@/apollo/agent/mutation';
import {
	GET_CASE,
	GET_EVIDENCE_URL,
	GET_EVIDENCES,
	GET_PETITION_PDF,
	GET_PETITIONS,
	GET_WAGE_CALCULATIONS,
	GET_WORK_LOGS,
} from '@/apollo/user/query';
import type { CaseFieldsFragment, ConsultationFieldsFragment, PetitionFieldsFragment } from '@/gql/graphql';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { Choice, Field } from '@/libs/components/fields';
import { PAGE_SIZE, Pager } from '@/libs/components/list';
import { ErrorNote, Loading, Note, Row, Section } from '@/libs/components/ui';
import { toKstTime } from '@/libs/date';
import { openFile } from '@/libs/files';
import { useFormat } from '@/libs/hooks/useFormat';
import { usePeriod } from '@/libs/hooks/usePeriod';
import { Breakdown } from '../../cases/[id]/result/Breakdown';
import { Basis, Months, Summary } from '../../cases/[id]/result/CalculationView';

const Calculation = ({ caseId }: { caseId: string }) => {
	const t = useTranslations('result');
	const place = useTranslations('workplace');
	const [index, setIndex] = useState('0');
	const { data, error } = useQuery(GET_WAGE_CALCULATIONS, { variables: { caseId } });
	const scenarios = data?.getWageCalculations.at(0)?.calcScenarios;
	if (error) return <ErrorNote error={error} />;
	if (!scenarios) return data ? null : <Loading />;
	const scenario = scenarios[Number(index)] ?? scenarios[0];
	return (
		<>
			{scenarios.length > 1 && (
				<Section divided sx={{ pb: 0 }}>
					<Choice
						label={t('size')}
						value={index}
						onChange={setIndex}
						options={scenarios.map(({ assumedSize }, i) => ({
							value: String(i),
							label: assumedSize ? place(assumedSize) : '–',
						}))}
					/>
				</Section>
			)}
			<Summary scenarios={scenarios} scenario={scenario} />
			<Months scenario={scenario} />
			<Breakdown scenario={scenario} />
			<Basis scenario={scenario} />
		</>
	);
};

const Logs = ({ found }: { found: CaseFieldsFragment }) => {
	const nav = useTranslations('nav');
	const t = useTranslations('log');
	const { date } = useFormat();
	const [page, setPage] = useState(1);
	const { data, error } = useQuery(GET_WORK_LOGS, {
		variables: {
			input: {
				page,
				limit: PAGE_SIZE,
				direction: 'ASC',
				search: { workplaceId: found.workplaceId, caseId: found._id },
			},
		},
	});
	const logs = data?.getWorkLogs;
	return (
		<Section divided title={nav('workLogs')}>
			<ErrorNote error={error} />
			{!logs && !error && <Loading />}
			{logs?.list.length === 0 && <Note>{t('noRecord')}</Note>}
			{logs?.list.map(({ _id, workDate, workStatus, workStartAt, workEndAt }) => (
				<Row key={_id} label={date(workDate)}>
					{workStartAt && workEndAt ? `${toKstTime(workStartAt)}–${toKstTime(workEndAt)}` : t(`statuses.${workStatus}`)}
				</Row>
			))}
			<Pager page={page} total={logs?.metaCounter[0]?.total ?? 0} onChange={setPage} />
		</Section>
	);
};

const Files = ({ caseId }: { caseId: string }) => {
	const t = useTranslations('evidence');
	const client = useApolloClient();
	const [page, setPage] = useState(1);
	const [openError, setOpenError] = useState<unknown>(null);
	const { data, error } = useQuery(GET_EVIDENCES, {
		variables: { input: { page, limit: PAGE_SIZE, direction: 'DESC', search: { caseId } } },
	});
	const files = data?.getEvidences;
	const open = (evidenceId: string) => {
		setOpenError(null);
		openFile(async () => {
			const answer = await client.query({
				query: GET_EVIDENCE_URL,
				variables: { evidenceId },
				fetchPolicy: 'no-cache',
			});
			return answer.data?.getEvidenceUrl.url;
		}).catch(setOpenError);
	};
	return (
		<Section divided title={t('title')}>
			<ErrorNote error={error ?? openError} />
			{!files && !error && <Loading />}
			{files?.list.length === 0 && <Note>{t('none')}</Note>}
			{files?.list.map(({ _id, evidenceTitle, evidenceType }) => (
				<Box key={_id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
					<Box sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
						{evidenceTitle} · {t(`types.${evidenceType}`)}
					</Box>
					<Button size="small" variant="text" onClick={() => open(_id)}>
						{t('open')}
					</Button>
				</Box>
			))}
			<Pager page={page} total={files?.metaCounter[0]?.total ?? 0} onChange={setPage} />
		</Section>
	);
};

const Review = ({ petition, onClose }: { petition: PetitionFieldsFragment; onClose: () => void }) => {
	const t = useTranslations('consult');
	const common = useTranslations('common');
	const [petitionContentKo, setKorean] = useState(petition.petitionContentKo ?? '');
	const [review, reviewing] = useMutation(REVIEW_PETITION, { refetchQueries: [GET_PETITIONS] });
	return (
		<ConfirmDialog
			isOpen
			text={t('review')}
			action={common('save')}
			isBusy={reviewing.loading || !petitionContentKo.trim()}
			onClose={onClose}
			onConfirm={() =>
				void review({ variables: { input: { _id: petition._id, petitionContentKo } } })
					.then(onClose)
					.catch(() => undefined)
			}
		>
			<Box sx={{ fontSize: 15, color: 'text.secondary' }}>{t('reviewHelp')}</Box>
			<Field
				label={t('korean')}
				multiline
				minRows={6}
				value={petitionContentKo}
				onChange={setKorean}
				slotProps={{ htmlInput: { maxLength: 5000, lang: 'ko' } }}
			/>
			<ErrorNote error={reviewing.error} />
		</ConfirmDialog>
	);
};

const Documents = ({ caseId, canReview }: { caseId: string; canReview: boolean }) => {
	const t = useTranslations('consult');
	const doc = useTranslations('doc');
	const client = useApolloClient();
	const [reviewed, setReviewed] = useState<PetitionFieldsFragment | null>(null);
	const [openError, setOpenError] = useState<unknown>(null);
	const { data, error } = useQuery(GET_PETITIONS, { variables: { caseId } });
	const list = data?.getPetitions;
	const open = (petitionId: string) => {
		setOpenError(null);
		openFile(async () => {
			const answer = await client.query({
				query: GET_PETITION_PDF,
				variables: { petitionId },
				fetchPolicy: 'no-cache',
			});
			return answer.data?.getPetitionPdf.url;
		}).catch(setOpenError);
	};
	return (
		<Section divided title={doc('title')}>
			<ErrorNote error={error ?? openError} />
			{!list && !error && <Loading />}
			{list?.length === 0 && <Note>{t('noDocument')}</Note>}
			{list?.map((petition) => (
				<Box key={petition._id} sx={{ p: 2, borderRadius: 1, bgcolor: 'surface.soft', display: 'grid', gap: 1 }}>
					<Box sx={{ fontWeight: 700 }}>{t(petition.petitionStatus === 'DRAFT' ? 'draft' : 'confirmed')}</Box>
					<Box sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
						{petition.petitionContentKo ?? petition.petitionStory}
					</Box>
					<Box sx={{ display: 'flex', gap: 1 }}>
						<Button size="small" variant="text" onClick={() => open(petition._id)}>
							{doc('download')}
						</Button>
						{canReview && petition.petitionStatus === 'DRAFT' && petition.petitionLanguage !== 'KO' && (
							<Button size="small" variant="text" onClick={() => setReviewed(petition)}>
								{t('review')}
							</Button>
						)}
					</Box>
				</Box>
			))}
			{reviewed && <Review petition={reviewed} onClose={() => setReviewed(null)} />}
		</Section>
	);
};

/** Only the parts that the worker shares are asked for. The API checks every one of them again. */
export const SharedCase = ({ consultation }: { consultation: ConsultationFieldsFragment }) => {
	const cases = useTranslations('cases');
	const period = usePeriod();
	const { caseId, consentScopes, agentType } = consultation;
	const { data, error, refetch } = useQuery(GET_CASE, { variables: { caseId } });
	const found = data?.getCase;
	if (!found) return error ? <ErrorNote error={error} onRetry={refetch} /> : <Loading />;
	return (
		<>
			<Section divided title={period(found)}>
				<Box>{found.caseTypes.map((type) => cases(`type.${type}`)).join(' · ')}</Box>
				{found.caseDesc && <Box sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{found.caseDesc}</Box>}
			</Section>
			<Calculation caseId={caseId} />
			{consentScopes.includes('WORK_LOG') && <Logs found={found} />}
			{consentScopes.includes('EVIDENCE') && <Files caseId={caseId} />}
			{consentScopes.includes('PETITION') && (
				<Documents caseId={caseId} canReview={agentType === 'LABOR_ATTORNEY' || agentType === 'LAWYER'} />
			)}
		</>
	);
};
