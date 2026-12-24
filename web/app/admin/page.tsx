import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AdminHome } from './AdminHome';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('nav'))('home') });

const AdminPage = () => <AdminHome />;
export default AdminPage;
