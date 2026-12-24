import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Notifications } from './Notifications';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('notif'))('title') });

const NotificationsPage = () => <Notifications />;
export default NotificationsPage;
