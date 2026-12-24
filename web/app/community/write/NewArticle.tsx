'use client';
import { useRouter } from 'next/navigation';
import { useMutation } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import { CREATE_BOARD_ARTICLE } from '@/apollo/community/mutation';
import type { BoardArticleInput } from '@/gql/graphql';
import { Page } from '@/libs/components/ui';
import { ArticleForm } from '../ArticleForm';

export const NewArticle = () => {
	const t = useTranslations('community');
	const router = useRouter();
	const [create, { loading, error }] = useMutation(CREATE_BOARD_ARTICLE);
	const save = async (input: BoardArticleInput) => {
		const { data } = await create({ variables: { input } });
		router.replace(`/community/${data?.createBoardArticle._id}`);
	};
	return (
		<Page back="/community" title={t('write')}>
			<ArticleForm isBusy={loading} error={error} onSave={(input) => void save(input).catch(() => undefined)} />
		</Page>
	);
};
