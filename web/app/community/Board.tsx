'use client';
import { useDeferredValue, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { useLocale, useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { GET_BOARD_ARTICLES } from '@/apollo/community/query';
import type { BoardArticleCategory, Language } from '@/gql/graphql';
import { Check, Field } from '@/libs/components/fields';
import { Filter, PAGE_SIZE, Pager } from '@/libs/components/list';
import { ErrorNote, LinkCard, Loading, Note, Page, Section, Tag } from '@/libs/components/ui';
import { enumValues } from '@/libs/enums';
import { WrittenBy } from './WrittenBy';

export const Board = ({ isLoggedIn }: { isLoggedIn: boolean }) => {
	const t = useTranslations('community');
	const admin = useTranslations('admin');
	const lang = useTranslations('lang');
	const [articleCategory, setCategory] = useState<BoardArticleCategory>();
	const [articleLanguage, setLanguage] = useState<Language | undefined>(useLocale().toUpperCase() as Language);
	const [text, setText] = useState('');
	const [isMine, setMine] = useState(false);
	const [page, setPage] = useState(1);
	const search = {
		articleCategory,
		articleLanguage,
		text: useDeferredValue(text.trim()) || undefined,
		isMine: isMine || undefined,
	};
	const { data, previousData, error, refetch } = useQuery(GET_BOARD_ARTICLES, {
		variables: { input: { page, limit: PAGE_SIZE, direction: 'DESC', search } },
	});
	const found = (data ?? previousData)?.getBoardArticles;
	const total = found?.metaCounter[0]?.total ?? 0;
	/** Another filter starts on the first page. */
	const change =
		<T,>(set: (value: T) => void) =>
		(value: T) => {
			set(value);
			setPage(1);
		};
	return (
		<Page title={t('title')}>
			<Section sx={{ pt: 1 }}>
				<Field
					label={t('search')}
					type="search"
					value={text}
					onChange={change(setText)}
					slotProps={{ htmlInput: { maxLength: 50 } }}
				/>
				<Box sx={{ display: 'flex', gap: 1.5 }}>
					<Filter
						label={admin('category')}
						value={articleCategory}
						onChange={change(setCategory)}
						options={enumValues.articleCategory.map((value) => ({ value, label: t(`category.${value}`) }))}
					/>
					<Filter
						label={admin('language')}
						value={articleLanguage}
						onChange={change(setLanguage)}
						options={enumValues.language.map((value) => ({ value, label: lang(value) }))}
					/>
				</Box>
				{isLoggedIn && <Check checked={isMine} onChange={change(setMine)} label={t('mine')} />}
				<Button variant="contained" href="/community/write">
					{t('write')}
				</Button>
			</Section>
			<Section divided title={found && admin('total', { n: total })}>
				<ErrorNote error={error} onRetry={refetch} />
				{!found && !error && <Loading />}
				{found?.list.length === 0 && <Note>{t('none')}</Note>}
				{found?.list.map((article) => (
					<LinkCard
						key={article._id}
						href={`/community/${article._id}`}
						title={article.articleTitle}
						text={
							<>
								<WrittenBy {...article} />
								<Box sx={{ mt: 0.75, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
									<Tag>{t(`category.${article.articleCategory}`)}</Tag>
									{article.articleStatus === 'HOLD' && <Tag icon="lock">{t('hidden')}</Tag>}
									<span>{t('counts', { likes: article.articleLikes, comments: article.articleComments })}</span>
								</Box>
							</>
						}
					/>
				))}
				<Pager page={page} total={total} onChange={setPage} />
			</Section>
			<Section divided>
				<LinkCard href="/stats" icon="people" title={t('statsTitle')} text={t('statsText')} />
			</Section>
		</Page>
	);
};
