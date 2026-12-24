import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getTranslations } from 'next-intl/server';
import { GET_BOARD_ARTICLE } from '@/apollo/community/query';
import { queryPublic } from '@/apollo/server';
import { SESSION_COOKIE } from '@/libs/session';
import { Article } from './Article';

const MINUTE = 60;

export const generateMetadata = async ({ params }: PageProps<'/community/[id]'>): Promise<Metadata> => {
	const data = await queryPublic(GET_BOARD_ARTICLE, { articleId: (await params).id }, MINUTE);
	return { title: data?.getBoardArticle.articleTitle ?? (await getTranslations('community'))('title') };
};

const ArticlePage = async ({ params }: PageProps<'/community/[id]'>) => (
	<Article articleId={(await params).id} isLoggedIn={(await cookies()).has(SESSION_COOKIE)} />
);
export default ArticlePage;
