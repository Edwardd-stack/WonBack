'use client';
import { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { GET_ALL_ARTICLES } from '@/apollo/admin/query';
import type { BoardArticleCategory, BoardArticleStatus } from '@/gql/graphql';
import { Filter, PAGE_SIZE, Pager } from '@/libs/components/list';
import { ErrorNote, LinkCard, Loading, Page, Section, Tag } from '@/libs/components/ui';
import { enumValues } from '@/libs/enums';
import { WrittenBy } from '../../community/WrittenBy';

const STATUSES: BoardArticleStatus[] = ['ACTIVE', 'HOLD'];

/** An article is hidden on its own page, after reading it. */
export const AllArticles = () => {
	const t = useTranslations('community');
	const nav = useTranslations('nav');
	const admin = useTranslations('admin');
	const [articleCategory, setCategory] = useState<BoardArticleCategory>();
	const [articleStatus, setStatus] = useState<BoardArticleStatus>();
	const [page, setPage] = useState(1);
	const { data, previousData, error, refetch } = useQuery(GET_ALL_ARTICLES, {
		variables: { input: { page, limit: PAGE_SIZE, direction: 'DESC', search: { articleCategory, articleStatus } } },
	});
	const found = (data ?? previousData)?.getAllBoardArticlesByAdmin;
	const total = found?.metaCounter[0]?.total ?? 0;
	return (
		<Page back="/admin" title={nav('articles')}>
			<Section sx={{ pt: 1 }}>
				<Box sx={{ display: 'flex', gap: 1.5 }}>
					<Filter
						label={admin('category')}
						value={articleCategory}
						onChange={(value) => {
							setCategory(value);
							setPage(1);
						}}
						options={enumValues.articleCategory.map((value) => ({ value, label: t(`category.${value}`) }))}
					/>
					<Filter
						label={admin('status')}
						value={articleStatus}
						onChange={(value) => {
							setStatus(value);
							setPage(1);
						}}
						options={STATUSES.map((value) => ({ value, label: admin(value === 'ACTIVE' ? 'shown' : 'hidden') }))}
					/>
				</Box>
				<Button variant="contained" href="/community/write">
					{t('write')}
				</Button>
			</Section>
			<Section divided title={found && admin('total', { n: total })}>
				<ErrorNote error={error} onRetry={refetch} />
				{!found && !error && <Loading />}
				{found?.list.map((article) => (
					<LinkCard
						key={article._id}
						href={`/community/${article._id}`}
						title={article.articleTitle}
						text={
							<>
								{t(`category.${article.articleCategory}`)} · <WrittenBy {...article} />
							</>
						}
						aside={article.articleStatus === 'HOLD' && <Tag icon="lock">{admin('hidden')}</Tag>}
					/>
				))}
				<Pager page={page} total={total} onChange={setPage} />
			</Section>
		</Page>
	);
};
