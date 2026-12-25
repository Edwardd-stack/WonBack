import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { isPublicDemo } from '@/libs/demo';
import { Evidences } from './Evidences';

export const generateMetadata = async (): Promise<Metadata> => ({
	title: (await getTranslations('evidence'))('title'),
});

/** `case` links the new files to a pay check. */
const EvidencesPage = async ({ searchParams }: PageProps<'/my/evidences'>) => {
	const { case: caseId } = await searchParams;
	return <Evidences caseId={typeof caseId === 'string' ? caseId : undefined} isClosed={isPublicDemo()} />;
};
export default EvidencesPage;
