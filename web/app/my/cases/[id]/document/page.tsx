import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CaseDocument } from './CaseDocument';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('doc'))('title') });

const DocumentPage = async ({ params }: PageProps<'/my/cases/[id]/document'>) => (
	<CaseDocument caseId={(await params).id} />
);
export default DocumentPage;
