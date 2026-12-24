import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Rules } from './Rules';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('nav'))('rules') });

const RulesPage = () => <Rules />;
export default RulesPage;
