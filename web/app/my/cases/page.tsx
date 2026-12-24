import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Cases } from './Cases';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('cases'))('title') });

const CasesPage = () => <Cases />;
export default CasesPage;
