import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getTranslations } from 'next-intl/server';
import { SESSION_COOKIE } from '@/libs/session';
import { Agents } from './Agents';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('agents'))('title') });

const AgentsPage = async ({ searchParams }: PageProps<'/agents'>) => {
	const { case: caseId } = await searchParams;
	return (
		<Agents
			isLoggedIn={(await cookies()).has(SESSION_COOKIE)}
			caseId={typeof caseId === 'string' ? caseId : undefined}
		/>
	);
};
export default AgentsPage;
