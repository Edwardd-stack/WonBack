import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Consultation } from './Consultation';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('consult'))('title') });

const ConsultationPage = async ({ params }: PageProps<'/my/consultations/[id]'>) => (
	<Consultation consultationId={(await params).id} />
);
export default ConsultationPage;
