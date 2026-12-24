import { getTranslations } from 'next-intl/server';
import { Empty, Page } from '@/libs/components/ui';

const NotFound = async () => {
	const t = await getTranslations('notFound');
	return (
		<Page>
			<Empty title={t('title')} text="404" href="/" action={t('toHome')} />
		</Page>
	);
};

export default NotFound;
