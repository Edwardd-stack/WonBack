import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Box from '@mui/material/Box';
import { GET_PUBLIC_STATS } from '@/apollo/community/query';
import { queryPublic } from '@/apollo/server';
import { Note, Page, Row, Section } from '@/libs/components/ui';

const HOUR = 60 * 60;

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('stats'))('title') });

const Bars = ({ items }: { items: { label: string; workers: number; text: string }[] }) => {
	const max = Math.max(...items.map(({ workers }) => workers));
	return items.map(({ label, workers, text }) => (
		<Box key={label}>
			<Row label={label}>{text}</Row>
			<Box aria-hidden sx={{ mt: 0.75, height: 12, borderRadius: '6px', bgcolor: 'surface.soft' }}>
				<Box sx={{ width: `${(workers / max) * 100}%`, height: 1, borderRadius: '6px', bgcolor: 'work.regular' }} />
			</Box>
		</Box>
	));
};

const StatsPage = async () => {
	const t = await getTranslations('stats');
	const cases = await getTranslations('cases');
	const region = await getTranslations('region');
	const industry = await getTranslations('industry');
	const errors = await getTranslations('error');
	const stats = (await queryPublic(GET_PUBLIC_STATS, {}, HOUR))?.getPublicStats;
	if (!stats) {
		return (
			<Page back="/community" title={t('title')}>
				<Section>
					<Note>{errors('unavailable')}</Note>
				</Section>
			</Page>
		);
	}
	const text = (workers: number) => t('atLeast', { n: workers });
	const groups = [
		{
			title: t('byCaseType'),
			items: stats.byCaseType.map(({ key, workers }) => ({
				label: cases(`type.${key}`),
				workers,
				text: text(workers),
			})),
		},
		{
			title: t('byIndustry'),
			items: stats.byIndustry.map(({ key, workers }) => ({ label: industry(key), workers, text: text(workers) })),
		},
		{
			title: t('byRegion'),
			items: stats.byRegion.map(({ key, workers }) => ({ label: region(key), workers, text: text(workers) })),
		},
	];
	return (
		<Page back="/community" title={t('title')}>
			<Section sx={{ pt: 1 }}>
				<Note icon="lock">{t('note', { n: stats.minimum })}</Note>
			</Section>
			{groups.map(({ title, items }) => (
				<Section divided key={title} title={title} sx={{ gap: 2 }}>
					{items.length ? <Bars items={items} /> : <Note>{t('tooFew')}</Note>}
				</Section>
			))}
		</Page>
	);
};
export default StatsPage;
