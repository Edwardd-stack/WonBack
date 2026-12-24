import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { OpenCases } from './OpenCases';

export const generateMetadata = async (): Promise<Metadata> => ({
	title: (await getTranslations('agents'))('openCases'),
});

const OpenCasesPage = () => <OpenCases />;
export default OpenCasesPage;
