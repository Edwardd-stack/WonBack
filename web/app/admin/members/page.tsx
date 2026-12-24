import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Members } from './Members';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('nav'))('members') });

const MembersPage = () => <Members />;
export default MembersPage;
