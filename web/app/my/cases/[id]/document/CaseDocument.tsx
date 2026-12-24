'use client';
import { useState } from 'react';
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react';
import { useLocale, useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { CONFIRM_PETITION, CREATE_PETITION, TRANSLATE_PETITION, UPDATE_PETITION } from '@/apollo/user/mutation';
import { GET_CASE_EVENTS, GET_PETITION_PDF, GET_PETITIONS, GET_WAGE_CALCULATIONS } from '@/apollo/user/query';
import type { Language, PetitionFieldsFragment } from '@/gql/graphql';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { Field, SelectField } from '@/libs/components/fields';
import { ErrorNote, Loading, Note, Page, Section } from '@/libs/components/ui';
import { toKstDate } from '@/libs/date';
import { openFile } from '@/libs/files';
import { useAiConsent } from '@/libs/hooks/useAiConsent';
import { useFormat } from '@/libs/hooks/useFormat';

const LANGUAGES: Language[] = ['KO', 'EN', 'UZ', 'RU', 'VI'];

const usePdfUrl = () => {
	const client = useApolloClient();
	return async (petitionId: string) => {
		const answer = await client.query({
			query: GET_PETITION_PDF,
			variables: { petitionId },
			fetchPolicy: 'no-cache',
		});
		return answer.data?.getPetitionPdf.url;
	};
};

const Editor = ({
	caseId,
	draft,
	calcVersion,
}: {
	caseId: string;
	draft?: PetitionFieldsFragment;
	calcVersion: number;
}) => {
	const t = useTranslations('doc');
	const ai = useTranslations('ai');
	const lang = useTranslations('lang');
	const locale = useLocale().toUpperCase() as Language;
	const getUrl = usePdfUrl();
	const [petitionLanguage, setLanguage] = useState<Language>(draft?.petitionLanguage ?? locale);
	const [petitionStory, setStory] = useState(draft?.petitionStory ?? '');
	const [korean, setKorean] = useState(draft?.petitionContentKo ?? '');
	/** Of the text in the fields. */
	const [version, setVersion] = useState(draft?.petitionVersion ?? 0);
	/** The text and the calculation that the last preview showed. */
	const [previewed, setPreviewed] = useState<string | null>(null);
	const [isAsking, setAsking] = useState(false);
	const [error, setError] = useState<unknown>(null);
	const options = { refetchQueries: [GET_PETITIONS, GET_CASE_EVENTS], awaitRefetchQueries: true };
	const [create, creating] = useMutation(CREATE_PETITION, options);
	const [update, updating] = useMutation(UPDATE_PETITION, options);
	const [confirm, confirming] = useMutation(CONFIRM_PETITION, options);

	const [translate, translating] = useMutation(TRANSLATE_PETITION, options);
	const { withConsent, consentDialog } = useAiConsent();

	const isKorean = petitionLanguage === 'KO';
	const isBusy = creating.loading || updating.loading || translating.loading;
	const isReady = petitionStory.trim() !== '' && (isKorean || korean.trim() !== '');
	const state = JSON.stringify([petitionLanguage, petitionStory, korean, calcVersion]);

	const save = async (): Promise<string | undefined> => {
		const fields = { petitionLanguage, petitionStory, petitionContentKo: isKorean ? null : korean.trim() || null };
		if (draft) {
			// A correction that a specialist made since this page was opened is not overwritten.
			const { data } = await update({ variables: { input: { _id: draft._id, petitionVersion: version, ...fields } } });
			if (data) setVersion(data.updatePetition.petitionVersion);
			return data?.updatePetition._id;
		}
		const { data } = await create({ variables: { input: { caseId, ...fields } } });
		if (data) setVersion(data.createPetition.petitionVersion);
		return data?.createPetition._id;
	};
	const run = (action: () => Promise<unknown>) => {
		setError(null);
		action().catch(setError);
	};
	const preview = async () => {
		await openFile(async () => {
			const petitionId = await save();
			return petitionId && (await getUrl(petitionId));
		});
		setPreviewed(state);
	};
	const translateStory = async () => {
		const petitionId = await save();
		if (!petitionId) return;
		const { data } = await translate({ variables: { petitionId } });
		setKorean(data?.translatePetition.petitionContentKo ?? '');
		if (data) setVersion(data.translatePetition.petitionVersion);
	};
	/** Only as long as both texts are the ones it was made from. */
	const backTranslation =
		draft?.petitionStory === petitionStory && draft.petitionContentKo === korean ? draft.petitionBackTranslation : null;
	const finish = async () => {
		if (!draft) return;
		await confirm({ variables: { input: { _id: draft._id, calcVersion, petitionVersion: version } } });
	};

	return (
		<Section sx={{ pt: 1, gap: 2.5 }}>
			<Typography sx={{ color: 'text.secondary' }}>{t('intro')}</Typography>
			<SelectField
				label={t('language')}
				value={petitionLanguage}
				onChange={setLanguage}
				options={LANGUAGES.map((value) => ({ value, label: lang(value) }))}
			/>
			<Field
				label={t('story')}
				multiline
				minRows={5}
				value={petitionStory}
				onChange={setStory}
				helperText={t('storyHelp')}
				slotProps={{ htmlInput: { maxLength: 5000 } }}
			/>
			{!isKorean && (
				<Button
					variant="soft"
					disabled={!petitionStory.trim() || isBusy}
					onClick={() => run(() => withConsent(() => run(translateStory)))}
				>
					{ai(translating.loading ? 'translating' : 'translate')}
				</Button>
			)}
			{!isKorean && (
				<Field
					label={t('korean')}
					multiline
					minRows={5}
					value={korean}
					onChange={setKorean}
					helperText={t('koreanHelp')}
					slotProps={{ htmlInput: { maxLength: 5000, lang: 'ko' } }}
				/>
			)}
			{!isKorean && backTranslation && (
				<Box sx={{ p: 2, borderRadius: 1, bgcolor: 'surface.soft' }}>
					<Box sx={{ fontWeight: 700, fontSize: 15 }}>{ai('back')}</Box>
					<Box sx={{ whiteSpace: 'pre-line', my: 1 }}>{backTranslation}</Box>
					<Typography variant="body2" sx={{ color: 'text.secondary' }}>
						{ai('backHelp')}
					</Typography>
				</Box>
			)}
			{consentDialog}
			<ErrorNote error={error} />
			<Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}>
				<Button variant="soft" disabled={!petitionStory.trim() || isBusy} onClick={() => run(save)}>
					{t('saveDraft')}
				</Button>
				<Button variant="soft" disabled={!isReady || isBusy} onClick={() => run(preview)}>
					{t('preview')}
				</Button>
			</Box>
			<Button variant="contained" disabled={!draft || previewed !== state || isBusy} onClick={() => setAsking(true)}>
				{t('confirm')}
			</Button>
			{previewed !== state && (
				<Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
					{t('previewFirst')}
				</Typography>
			)}
			<ConfirmDialog
				isOpen={isAsking}
				text={t('confirmAsk', { version: calcVersion })}
				action={t('confirm')}
				isBusy={confirming.loading}
				onClose={() => setAsking(false)}
				onConfirm={() => {
					run(finish);
					setAsking(false);
				}}
			/>
		</Section>
	);
};

export const CaseDocument = ({ caseId }: { caseId: string }) => {
	const t = useTranslations('doc');
	const { date } = useFormat();
	const getUrl = usePdfUrl();
	const [isNew, setNew] = useState(false);
	const [openError, setOpenError] = useState<unknown>(null);
	const petitions = useQuery(GET_PETITIONS, { variables: { caseId } });
	const history = useQuery(GET_WAGE_CALCULATIONS, { variables: { caseId } });
	const error = petitions.error ?? history.error;
	const back = `/my/cases/${caseId}/result`;
	if (error) {
		return (
			<Page back={back} title={t('title')}>
				<ErrorNote error={error} onRetry={() => Promise.all([petitions.refetch(), history.refetch()])} />
			</Page>
		);
	}
	if (!petitions.data || !history.data) return <Loading />;

	const calcVersion = history.data.getWageCalculations.at(0)?.calcVersion;
	const list = petitions.data.getPetitions;
	const draft = list.find(({ petitionStatus }) => petitionStatus === 'DRAFT');
	const confirmed = list.filter(({ petitionStatus }) => petitionStatus === 'CONFIRMED');
	const isEditing = draft !== undefined || isNew || confirmed.length === 0;

	return (
		<Page back={back} title={t('title')}>
			{!calcVersion && (
				<Section>
					<Note>{t('needCalc')}</Note>
				</Section>
			)}
			{confirmed.length > 0 && (
				<Section title={t('confirmed')} sx={{ pt: 1 }}>
					{confirmed.map(({ _id, confirmedAt, calcVersion: version }) => (
						<Box key={_id} sx={{ p: 2, borderRadius: 1, bgcolor: 'surface.soft' }}>
							<Typography variant="body2" sx={{ mb: 1 }}>
								{t('confirmedOn', { date: date(toKstDate(confirmedAt ?? '')), version: version ?? 0 })}
							</Typography>
							<Button
								size="small"
								variant="contained"
								onClick={() => {
									setOpenError(null);
									openFile(() => getUrl(_id)).catch(setOpenError);
								}}
							>
								{t('download')}
							</Button>
						</Box>
					))}
					<ErrorNote error={openError} />
					{!isEditing && calcVersion && (
						<Button variant="soft" onClick={() => setNew(true)}>
							{t('newOne')}
						</Button>
					)}
				</Section>
			)}
			{/* The editor keeps its text when the first save turns it into a draft. */}
			{calcVersion && isEditing && (
				<Editor key={confirmed.length} caseId={caseId} draft={draft} calcVersion={calcVersion} />
			)}
		</Page>
	);
};
