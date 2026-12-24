'use client';
import { useState, type FormEvent } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { REMOVE_COMMENT_BY_ADMIN } from '@/apollo/admin/mutation';
import { CREATE_COMMENT, REMOVE_COMMENT, UPDATE_COMMENT } from '@/apollo/community/mutation';
import { GET_BOARD_ARTICLE, GET_COMMENTS } from '@/apollo/community/query';
import type { CommentFieldsFragment } from '@/gql/graphql';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { Field } from '@/libs/components/fields';
import { PAGE_SIZE, Pager } from '@/libs/components/list';
import { ErrorNote, Loading, Note, Section } from '@/libs/components/ui';
import { WrittenBy } from '../WrittenBy';

const MAX = { htmlInput: { maxLength: 1000 } };

const CommentItem = ({ comment, isAdmin }: { comment: CommentFieldsFragment; isAdmin: boolean }) => {
	const t = useTranslations('community');
	const common = useTranslations('common');
	const { _id: commentId, commentContent, isMine } = comment;
	const [text, setText] = useState<string | null>(null);
	const [isRemoving, setRemoving] = useState(false);
	const [update, updating] = useMutation(UPDATE_COMMENT);
	const [remove, removing] = useMutation(isMine ? REMOVE_COMMENT : REMOVE_COMMENT_BY_ADMIN, {
		variables: { commentId },
		refetchQueries: [GET_COMMENTS, GET_BOARD_ARTICLE],
	});
	const isEditing = text !== null;
	return (
		<Box component="li" sx={{ py: 1.5, borderBottom: 1, borderColor: 'divider', display: 'grid', gap: 0.5 }}>
			<WrittenBy {...comment} hasLink />
			{isEditing ? (
				<Field label={t('comment')} multiline minRows={2} value={text} onChange={setText} slotProps={MAX} />
			) : (
				<Box sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{commentContent}</Box>
			)}
			<ErrorNote error={updating.error} />
			<Box sx={{ display: 'flex', justifyContent: 'flex-end', '&:empty': { display: 'none' } }}>
				{isMine && !isEditing && (
					<Button size="small" variant="text" onClick={() => setText(commentContent)}>
						{common('edit')}
					</Button>
				)}
				{isEditing && (
					<>
						<Button size="small" variant="text" onClick={() => setText(null)}>
							{common('cancel')}
						</Button>
						<Button
							size="small"
							variant="text"
							disabled={!text.trim() || updating.loading}
							onClick={() =>
								void update({ variables: { input: { _id: commentId, commentContent: text } } })
									.then(() => setText(null))
									.catch(() => undefined)
							}
						>
							{common('save')}
						</Button>
					</>
				)}
				{(isMine || isAdmin) && !isEditing && (
					<Button size="small" variant="text" onClick={() => setRemoving(true)}>
						{common('remove')}
					</Button>
				)}
			</Box>
			<ConfirmDialog
				isOpen={isRemoving}
				text={t('removeCommentAsk')}
				action={common('remove')}
				isBusy={removing.loading}
				onClose={() => setRemoving(false)}
				onConfirm={() =>
					void remove()
						.then(() => setRemoving(false))
						.catch(() => undefined)
				}
			>
				<ErrorNote error={removing.error} />
			</ConfirmDialog>
		</Box>
	);
};

export const Comments = ({
	articleId,
	isLoggedIn,
	isAdmin,
}: {
	articleId: string;
	isLoggedIn: boolean;
	isAdmin: boolean;
}) => {
	const t = useTranslations('community');
	const [page, setPage] = useState(1);
	const [commentContent, setText] = useState('');
	const { data, previousData, error, refetch } = useQuery(GET_COMMENTS, {
		variables: { input: { page, limit: PAGE_SIZE, direction: 'ASC', search: { articleId } } },
	});
	const [create, creating] = useMutation(CREATE_COMMENT, { refetchQueries: [GET_COMMENTS, GET_BOARD_ARTICLE] });
	const found = (data ?? previousData)?.getComments;
	const total = found?.metaCounter[0]?.total ?? 0;
	const send = async (event: FormEvent) => {
		event.preventDefault();
		await create({ variables: { input: { articleId, commentContent } } });
		setText('');
		// The new one is the last.
		setPage(Math.ceil((total + 1) / PAGE_SIZE));
	};
	return (
		<Section divided title={t('comments', { n: total })}>
			<ErrorNote error={error} onRetry={refetch} />
			{!found && !error && <Loading />}
			{found && total === 0 && <Note icon="chat">{t('noComments')}</Note>}
			<Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
				{found?.list.map((comment) => (
					<CommentItem key={comment._id} {...{ comment, isAdmin }} />
				))}
			</Box>
			<Pager page={page} total={total} onChange={setPage} />
			{isLoggedIn ? (
				<Box
					component="form"
					onSubmit={(event) => void send(event).catch(() => undefined)}
					sx={{ display: 'grid', gap: 1.25 }}
				>
					<Field
						label={t('writeComment')}
						multiline
						minRows={2}
						value={commentContent}
						onChange={setText}
						slotProps={MAX}
					/>
					<ErrorNote error={creating.error} />
					<Button type="submit" variant="contained" disabled={!commentContent.trim() || creating.loading}>
						{t('sendComment')}
					</Button>
				</Box>
			) : (
				<Button variant="soft" href={`/account/join?mode=login&next=${encodeURIComponent(`/community/${articleId}`)}`}>
					{t('loginToComment')}
				</Button>
			)}
		</Section>
	);
};
