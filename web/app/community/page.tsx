import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getTranslations } from 'next-intl/server';
import { SESSION_COOKIE } from '@/libs/session';
import { Board } from './Board';

export const generateMetadata = async (): Promise<Metadata> => ({
	title: (await getTranslations('community'))('title'),
});

const CommunityPage = async () => <Board isLoggedIn={(await cookies()).has(SESSION_COOKIE)} />;
export default CommunityPage;
