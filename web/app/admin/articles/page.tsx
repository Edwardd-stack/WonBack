import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AllArticles } from './AllArticles';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('nav'))('articles') });

const AllArticlesPage = () => <AllArticles />;
export default AllArticlesPage;
