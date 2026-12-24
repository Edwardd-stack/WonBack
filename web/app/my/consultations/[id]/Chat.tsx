'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { useLocale, useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { CREATE_MESSAGE, READ_MESSAGES, TRANSLATE_MESSAGE } from '@/apollo/agent/mutation';
import { GET_CONSULTATION, GET_MESSAGES } from '@/apollo/agent/query';
import { GET_MY_PROFILE, GET_UNREAD_COUNT } from '@/apollo/user/query';
import type { ConsultationFieldsFragment, Language, MessageFieldsFragment } from '@/gql/graphql';
import { Field } from '@/libs/components/fields';
import { ErrorNote, Loading, Note, Section } from '@/libs/components/ui';
import { formatDate, toKstDate, toKstTime } from '@/libs/date';
import { useAiConsent } from '@/libs/hooks/useAiConsent';

/** Questions about pay are answered within hours, so asking every few seconds is enough. */
const POLL = 10_000;
const PAGE = 50;

const Bubble = ({ message, isMine }: { message: MessageFieldsFragment; isMine: boolean }) => {
	const t = useTranslations('consult');
	const ai = useTranslations('ai');
	const language = useLocale().toUpperCase() as Language;
	const [translate, { loading, error }] = useMutation(TRANSLATE_MESSAGE);
	const { withConsent, consentDialog } = useAiConsent();
	const { _id, messageContent, messageTranslations, createdAt, readAt } = message;
	const translation = messageTranslations.find((item) => item.language === language);
	const run = () => void translate({ variables: { input: { _id, language } } }).catch(() => undefined);
	return (
		<Box
			component="li"
			sx={{ alignSelf: isMine ? 'flex-end' : 'flex-start', maxWidth: '85%', display: 'grid', gap: 0.5 }}
		>
			<Box
				sx={{
					px: 2,
					py: 1.25,
					borderRadius: 1,
					bgcolor: isMine ? 'surface.badge' : 'surface.soft',
					whiteSpace: 'pre-line',
					overflowWrap: 'anywhere',
				}}
			>
				{messageContent}
				{translation && (
					<Box sx={{ mt: 1, pt: 1, borderTop: 1, borderColor: 'divider' }}>
						<Box sx={{ fontSize: 13, color: 'text.secondary' }}>{t('byAi')}</Box>
						{translation.text}
					</Box>
				)}
			</Box>
			<Box
				sx={{
					display: 'flex',
					alignItems: 'center',
					justifyContent: isMine ? 'flex-end' : 'flex-start',
					fontSize: 13,
					color: 'text.secondary',
				}}
			>
				{formatDate(toKstDate(createdAt))} {toKstTime(createdAt)}
				{isMine && readAt && ` · ${t('read')}`}
				{!isMine && !translation && (
					<Button
						size="small"
						variant="text"
						disabled={loading}
						onClick={() => void withConsent(run).catch(() => undefined)}
					>
						{ai(loading ? 'translating' : 'translate')}
					</Button>
				)}
			</Box>
			<ErrorNote error={error} />
			{consentDialog}
		</Box>
	);
};

export const Chat = ({ consultation, isOpen }: { consultation: ConsultationFieldsFragment; isOpen: boolean }) => {
	const t = useTranslations('consult');
	const { _id: consultationId } = consultation;
	const me = useQuery(GET_MY_PROFILE).data?.getMyProfile._id;
	const [page, setPage] = useState(1);
	const [text, setText] = useState('');
	const { data, previousData, error, refetch } = useQuery(GET_MESSAGES, {
		variables: { input: { page, limit: PAGE, direction: 'DESC', search: { consultationId } } },
		pollInterval: isOpen ? POLL : 0,
	});
	const [create, creating] = useMutation(CREATE_MESSAGE, { refetchQueries: [GET_MESSAGES] });
	const [read] = useMutation(READ_MESSAGES, { refetchQueries: [GET_CONSULTATION, GET_UNREAD_COUNT] });
	const found = (data ?? previousData)?.getMessages;
	const total = found?.metaCounter[0]?.total ?? 0;
	const newest = me && found?.list.find(({ senderId, readAt }) => senderId !== me && !readAt)?._id;

	useEffect(() => {
		if (newest) void read({ variables: { consultationId } }).catch(() => undefined);
	}, [newest, read, consultationId]);

	const send = async (event: FormEvent) => {
		event.preventDefault();
		await create({ variables: { input: { consultationId, messageContent: text } } });
		setText('');
		setPage(1);
	};
	return (
		<Section
			divided
			title={t('messages')}
			sx={{
				borderTopWidth: { md: 0 },
				position: { md: 'sticky' },
				top: 72,
				maxHeight: { md: 'calc(100dvh - 88px)' },
				overflowY: { md: 'auto' },
			}}
		>
			<ErrorNote error={error} onRetry={refetch} />
			{!found && !error && <Loading />}
			{total > page * PAGE && (
				<Button size="small" variant="text" onClick={() => setPage(page + 1)}>
					{t('older')}
				</Button>
			)}
			{found && total === 0 && <Note icon="chat">{t('noMessages')}</Note>}
			<Box
				component="ul"
				aria-live="polite"
				sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 2 }}
			>
				{found?.list.toReversed().map((message) => (
					<Bubble key={message._id} message={message} isMine={message.senderId === me} />
				))}
			</Box>
			{page > 1 && (
				<Button size="small" variant="text" onClick={() => setPage(page - 1)}>
					{t('newer')}
				</Button>
			)}
			{isOpen ? (
				<Box
					component="form"
					onSubmit={(event) => void send(event).catch(() => undefined)}
					sx={{ display: 'grid', gap: 1.25 }}
				>
					<Field
						label={t('write')}
						multiline
						minRows={2}
						value={text}
						onChange={setText}
						slotProps={{ htmlInput: { maxLength: 2000 } }}
					/>
					<ErrorNote error={creating.error} />
					<Button type="submit" variant="contained" disabled={!text.trim() || creating.loading}>
						{t('send')}
					</Button>
				</Box>
			) : (
				<Note>{t('ended')}</Note>
			)}
		</Section>
	);
};
