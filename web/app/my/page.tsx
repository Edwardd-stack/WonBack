import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Dashboard } from './Dashboard';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('nav'))('home') });

const MyPage = () => <Dashboard />;
export default MyPage;
