import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Consultations } from './Consultations';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('consult'))('title') });

const ConsultationsPage = () => <Consultations />;
export default ConsultationsPage;
