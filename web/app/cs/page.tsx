import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import { queryPublic } from '@/apollo/server';
import { GET_NOTICES } from '@/apollo/user/query';
import type { Language } from '@/gql/graphql';
import { Icon } from '@/libs/components/icons';
import { Note, Page, Section } from '@/libs/components/ui';
import { formatDate, toKstDate } from '@/libs/date';

const MINUTE = 60;
const SECTIONS = [
	{ category: 'NOTICE', title: 'notices' },
	{ category: 'FAQ', title: 'faq' },
	{ category: 'TERMS', title: 'terms' },
] as const;

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('cs'))('title') });

const HelpPage = async () => {
	const t = await getTranslations('cs');
	const errors = await getTranslations('error');
	const noticeLanguage = (await getLocale()).toUpperCase() as Language;
	const data = await queryPublic(
		GET_NOTICES,
		{ input: { page: 1, limit: 50, direction: 'DESC', search: { noticeLanguage } } },
		MINUTE,
	);
	const list = data?.getNotices.list ?? [];
	return (
		<Page title={t('title')}>
			{list.length === 0 && (
				<Section>
					<Note>{data ? t('none') : errors('unavailable')}</Note>
				</Section>
			)}
			{SECTIONS.map(({ category, title }) => {
				const items = list.filter(({ noticeCategory }) => noticeCategory === category);
				return (
					items.length > 0 && (
						<Section key={category} title={t(title)} sx={{ gap: 0.5 }}>
							{items.map(({ _id, noticeTitle, noticeContent, createdAt }) => (
								<Accordion
									key={_id}
									disableGutters
									elevation={0}
									sx={{
										bgcolor: 'transparent',
										borderBottom: 1,
										borderColor: 'divider',
										'&::before': { display: 'none' },
									}}
								>
									<AccordionSummary expandIcon={<Icon name="down" size={20} />} sx={{ px: 0 }}>
										<Box>
											<Box sx={{ fontWeight: 700 }}>{noticeTitle}</Box>
											{category !== 'FAQ' && (
												<Box sx={{ fontSize: 14, color: 'text.secondary' }}>{formatDate(toKstDate(createdAt))}</Box>
											)}
										</Box>
									</AccordionSummary>
									<AccordionDetails sx={{ px: 0, whiteSpace: 'pre-line' }}>{noticeContent}</AccordionDetails>
								</Accordion>
							))}
						</Section>
					)
				);
			})}
		</Page>
	);
};
export default HelpPage;
