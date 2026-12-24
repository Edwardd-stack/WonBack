'use client';
import { useTranslations } from 'next-intl';
import { Empty, Loading, Page } from '@/libs/components/ui';
import { useWorkplace } from '@/libs/hooks/useWorkplace';
import { WorkplaceForm } from '../WorkplaceForm';

export const EditWorkplace = ({ id }: { id: string }) => {
	const t = useTranslations('workplace');
	const error = useTranslations('error');
	const { workplaces, isLoading } = useWorkplace();
	if (isLoading) return <Loading />;
	const saved = workplaces.find(({ _id }) => _id === id);
	if (saved) return <WorkplaceForm saved={saved} />;
	return (
		<Page>
			<Empty title={error('NOT_FOUND')} text="" href="/my/workplaces" action={t('title')} />
		</Page>
	);
};
