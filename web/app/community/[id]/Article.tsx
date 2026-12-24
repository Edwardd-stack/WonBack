'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { UPDATE_ARTICLE_BY_ADMIN } from '@/apollo/admin/mutation';
import { LIKE_BOARD_ARTICLE, REMOVE_BOARD_ARTICLE, UPDATE_BOARD_ARTICLE } from '@/apollo/community/mutation';
import { GET_BOARD_ARTICLE } from '@/apollo/community/query';
import type { GetBoardArticleQuery } from '@/gql/graphql';
import { ConfirmDialog } from '@/libs/components/ConfirmDialog';
import { ErrorNote, Loading, Note, Page, Section, Tag } from '@/libs/components/ui';
import { useRole } from '@/libs/hooks/useRole';
import { ArticleForm } from '../ArticleForm';
import { WrittenBy } from '../WrittenBy';
import { Comments } from './Comments';

type Item = GetBoardArticleQuery['getBoardArticle'];

const Edit = ({ article, onDone }: { article: Item; onDone: () => void }) => {
	const t = useTranslations('community');
	const [update, { loading, error }] = useMutation(UPDATE_BOARD_ARTICLE);
	const { _id, articleCategory, articleLanguage, articleTitle, articleContent } = article;
	return (
		<Page title={t('edit')}>
			<ArticleForm
				start={{ articleCategory, articleLanguage, articleTitle, articleContent }}
				isBusy={loading}
				error={error}
				onCancel={onDone}
				onSave={(input) =>
					void update({ variables: { input: { _id, ...input } } })
						.then(onDone)
						.catch(() => undefined)
				}
			/>
		</Page>
	);
};

export const Article = ({ articleId, isLoggedIn }: { articleId: string; isLoggedIn: boolean }) => {
	const t = useTranslations('community');
	const common = useTranslations('common');
	const router = useRouter();
	const isAdmin = useRole(!isLoggedIn) === 'ADMIN';
	const { data, error, refetch } = useQuery(GET_BOARD_ARTICLE, { variables: { articleId } });
	const [like, liking] = useMutation(LIKE_BOARD_ARTICLE, { variables: { articleId } });
	const [remove, removing] = useMutation(REMOVE_BOARD_ARTICLE, { variables: { articleId } });
	const [setStatus, changing] = useMutation(UPDATE_ARTICLE_BY_ADMIN);
	const [isEditing, setEditing] = useState(false);
	const [isRemoving, setRemoving] = useState(false);
	const article = data?.getBoardArticle;
	if (!article) {
		return (
			<Page back="/community" title={t('title')}>
				{error ? <ErrorNote error={error} onRetry={refetch} /> : <Loading />}
			</Page>
		);
	}
	if (isEditing) return <Edit article={article} onDone={() => setEditing(false)} />;
	const isHidden = article.articleStatus === 'HOLD';
	return (
		<Page back="/community" title={article.articleTitle}>
			<Section sx={{ pt: 1 }}>
				<Box sx={{ display: 'flex', gap: 1 }}>
					<Tag>{t(`category.${article.articleCategory}`)}</Tag>
					{isHidden && <Tag icon="lock">{t('hidden')}</Tag>}
				</Box>
				<WrittenBy {...article} hasLink />
				{isHidden && <Note icon="lock">{t('hiddenNote')}</Note>}
				<Box sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere', py: 1 }}>{article.articleContent}</Box>
				<ErrorNote error={liking.error ?? changing.error} />
				<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
					{isLoggedIn && (
						<Button
							size="small"
							variant={article.meLiked ? 'contained' : 'soft'}
							aria-pressed={article.meLiked}
							disabled={liking.loading}
							onClick={() => void like().catch(() => undefined)}
						>
							{t('like', { n: article.articleLikes })}
						</Button>
					)}
					{article.isMine && (
						<>
							<Button size="small" variant="text" onClick={() => setEditing(true)}>
								{common('edit')}
							</Button>
							<Button size="small" variant="text" onClick={() => setRemoving(true)}>
								{common('remove')}
							</Button>
						</>
					)}
					{isAdmin && (
						<Button
							size="small"
							variant="text"
							disabled={changing.loading}
							onClick={() =>
								void setStatus({
									variables: { input: { _id: articleId, articleStatus: isHidden ? 'ACTIVE' : 'HOLD' } },
								}).catch(() => undefined)
							}
						>
							{t(isHidden ? 'show' : 'hide')}
						</Button>
					)}
				</Box>
			</Section>
			<Comments articleId={articleId} isLoggedIn={isLoggedIn} isAdmin={isAdmin} />
			<ConfirmDialog
				isOpen={isRemoving}
				text={t('removeAsk')}
				action={common('remove')}
				isBusy={removing.loading}
				onClose={() => setRemoving(false)}
				onConfirm={() =>
					void remove()
						.then(() => router.replace('/community'))
						.catch(() => undefined)
				}
			>
				<ErrorNote error={removing.error} />
			</ConfirmDialog>
		</Page>
	);
};
