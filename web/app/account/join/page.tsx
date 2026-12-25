import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { getDemoAccounts, isPublicDemo } from '@/libs/demo';
import { JoinForm } from './JoinForm';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('join'))('signup') });

/** Only a path of this site, so that a link cannot send a member to another one after the login. */
const safePath = (next: string | undefined) => (next && /^\/(?![/\\])/.test(next) ? next : '/my');

const JoinPage = async ({ searchParams }: PageProps<'/account/join'>) => {
	const { mode, next } = await searchParams;
	const target = typeof next === 'string' ? next : undefined;
	// Who was sent here from a page of a member already has an account.
	return (
		<JoinForm
			startsWithLogin={mode === 'login' || target !== undefined}
			next={safePath(target)}
			demoAccounts={getDemoAccounts()}
			isPublicDemo={isPublicDemo()}
		/>
	);
};

export default JoinPage;
