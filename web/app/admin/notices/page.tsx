import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Notices } from './Notices';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('nav'))('notices') });

const NoticesPage = () => <Notices />;
export default NoticesPage;
