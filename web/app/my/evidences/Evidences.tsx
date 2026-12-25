'use client';
import { useState } from 'react';
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { REMOVE_EVIDENCE } from '@/apollo/user/mutation';
import { GET_EVIDENCE_URL, GET_EVIDENCES } from '@/apollo/user/query';
import type { EvidenceFieldsFragment } from '@/gql/graphql';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { Icon } from '@/libs/components/icons';
import { Empty, ErrorNote, Loading, Note, Page, Section } from '@/libs/components/ui';
import { WorkplacePicker } from '@/libs/components/WorkplacePicker';
import { toKstDate } from '@/libs/date';
import { formatBytes, openFile } from '@/libs/files';
import { useFormat } from '@/libs/hooks/useFormat';
import { useWorkplace } from '@/libs/hooks/useWorkplace';
import { Uploader } from './Uploader';
import { DocumentValues } from './DocumentValues';

const PAGE = 50;

const Item = ({
	evidence,
	onOpen,
	onRemove,
}: {
	evidence: EvidenceFieldsFragment;
	onOpen: () => void;
	onRemove: () => void;
}) => {
	const t = useTranslations('evidence');
	const common = useTranslations('common');
	const { date } = useFormat();
	const { evidenceTitle, evidenceType, evidenceDate, evidenceSize, evidenceMime, createdAt, caseId } = evidence;
	return (
		<Box component="li" sx={{ borderBottom: 1, borderColor: 'divider', py: 1.5 }}>
			<Box sx={{ display: 'flex', gap: 1.5 }}>
				<Icon name="file" />
				<Box sx={{ flex: 1, minWidth: 0 }}>
					<Box sx={{ fontWeight: 700 }}>{evidenceTitle}</Box>
					<Box sx={{ fontSize: 14, color: 'text.secondary' }}>
						{[
							t(`types.${evidenceType}`),
							date(evidenceDate ?? toKstDate(createdAt)),
							evidenceMime === 'application/pdf' ? 'PDF' : evidenceMime === 'image/png' ? 'PNG' : 'JPG',
							formatBytes(evidenceSize),
						].join(' · ')}
					</Box>
					{caseId && <Box sx={{ fontSize: 14, color: 'text.secondary' }}>{t('linked')}</Box>}
				</Box>
			</Box>
			<Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
				<Button
					size="small"
					variant="text"
					aria-label={`${common('remove')}: ${evidenceTitle}`}
					onClick={onRemove}
					sx={{ color: 'text.secondary' }}
				>
					{common('remove')}
				</Button>
				<Button size="small" variant="text" aria-label={`${t('open')}: ${evidenceTitle}`} onClick={onOpen}>
					{t('open')}
				</Button>
			</Box>
			<DocumentValues evidence={evidence} />
		</Box>
	);
};

const List = ({ workplaceId }: { workplaceId: string }) => {
	const t = useTranslations('evidence');
	const common = useTranslations('common');
	const client = useApolloClient();
	const [page, setPage] = useState(1);
	const [removing, setRemoving] = useState<string | null>(null);
	const [openError, setOpenError] = useState<unknown>(null);
	const { data, error, refetch } = useQuery(GET_EVIDENCES, {
		variables: { input: { page, limit: PAGE, direction: 'DESC', search: { workplaceId } } },
	});
	const [remove, removal] = useMutation(REMOVE_EVIDENCE, { refetchQueries: [GET_EVIDENCES] });

	if (error) return <ErrorNote error={error} onRetry={refetch} />;
	if (!data) return <Loading />;
	const { list, metaCounter } = data.getEvidences;
	const total = metaCounter.at(0)?.total ?? 0;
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
		<Section divided title={t('list')} action={common('count', { n: total })}>
			<ErrorNote error={openError ?? removal.error} />
			{list.length === 0 && <Typography sx={{ color: 'text.secondary' }}>{t('none')}</Typography>}
			<Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
				{list.map((evidence) => (
					<Item
						key={evidence._id}
						evidence={evidence}
						onOpen={() => open(evidence._id)}
						onRemove={() => setRemoving(evidence._id)}
					/>
				))}
			</Box>
			{total > PAGE && (
				<Box sx={{ display: 'flex', gap: 1 }}>
					<Button size="small" variant="soft" disabled={page === 1} onClick={() => setPage(page - 1)} sx={{ flex: 1 }}>
						{common('back')}
					</Button>
					<Button
						size="small"
						variant="soft"
						disabled={page * PAGE >= total}
						onClick={() => setPage(page + 1)}
						sx={{ flex: 1 }}
					>
						{common('next')}
					</Button>
				</Box>
			)}
			<ConfirmDialog
				isOpen={removing !== null}
				text={t('removeAsk')}
				action={common('remove')}
				isBusy={removal.loading}
				onClose={() => setRemoving(null)}
				onConfirm={() => {
					if (removing) {
						void remove({ variables: { evidenceId: removing } })
							.catch(() => undefined)
							.finally(() => setRemoving(null));
					}
				}}
			/>
		</Section>
	);
};

export const Evidences = ({ caseId, isClosed }: { caseId?: string; isClosed: boolean }) => {
	const t = useTranslations('evidence');
	const dash = useTranslations('dash');
	const errors = useTranslations('error');
	const places = useWorkplace();
	const { workplace, isLoading, error, refetch } = places;
	if (isLoading) return <Loading />;
	if (!workplace) {
		return (
			<Page title={t('title')}>
				{error ? (
					<ErrorNote error={error} onRetry={refetch} />
				) : (
					<Empty
						title={dash('emptyTitle')}
						text={dash('emptyText')}
						href="/my/workplaces/new"
						action={dash('addWorkplace')}
					/>
				)}
			</Page>
		);
	}
	return (
		<Page title={t('title')} wide back={caseId && `/my/cases/${caseId}/result`}>
			<WorkplacePicker {...places} />
			<Box sx={{ display: 'grid', gridTemplateColumns: { md: '1fr 1fr' }, gap: { md: 4 }, alignItems: 'start' }}>
				<Section sx={{ pt: 1 }}>
					<Typography variant="h2" sx={{ whiteSpace: 'pre-line', fontSize: 20 }}>
						{t('intro')}
					</Typography>
					<Typography sx={{ color: 'text.secondary', fontSize: 15, mb: 1 }}>{t('introText')}</Typography>
					{isClosed ? (
						<Note icon="lock">{errors('CLOSED_IN_DEMO')}</Note>
					) : (
						<Uploader workplaceId={workplace._id} caseId={caseId} />
					)}
				</Section>
				<List key={workplace._id} workplaceId={workplace._id} />
			</Box>
		</Page>
	);
};
