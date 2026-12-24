import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Result } from './Result';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('cases'))('title') });

const ResultPage = async ({ params }: PageProps<'/my/cases/[id]/result'>) => <Result caseId={(await params).id} />;
export default ResultPage;
