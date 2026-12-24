import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AllCases } from './AllCases';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('nav'))('cases') });

const AllCasesPage = () => <AllCases />;
export default AllCasesPage;
