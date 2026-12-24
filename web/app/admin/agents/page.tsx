import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AllAgents } from './AllAgents';

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('nav'))('agents') });

const AllAgentsPage = () => <AllAgents />;
export default AllAgentsPage;
