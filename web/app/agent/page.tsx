import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AgentHome } from './AgentHome';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('nav'))('home') });

const AgentHomePage = () => <AgentHome />;
export default AgentHomePage;
