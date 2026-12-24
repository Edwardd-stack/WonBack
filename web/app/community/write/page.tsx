import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { NewArticle } from './NewArticle';

export const generateMetadata = async (): Promise<Metadata> => ({
	title: (await getTranslations('community'))('write'),
});

const WritePage = () => <NewArticle />;
export default WritePage;
