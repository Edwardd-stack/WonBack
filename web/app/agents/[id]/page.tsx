import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getTranslations } from 'next-intl/server';
import { SESSION_COOKIE } from '@/libs/session';
import { Agent } from './Agent';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('agents'))('title') });

const AgentPage = async ({ params, searchParams }: PageProps<'/agents/[id]'>) => {
	const { case: caseId } = await searchParams;
	return (
		<Agent
			agentId={(await params).id}
			isLoggedIn={(await cookies()).has(SESSION_COOKIE)}
			caseId={typeof caseId === 'string' ? caseId : undefined}
		/>
	);
};
export default AgentPage;
