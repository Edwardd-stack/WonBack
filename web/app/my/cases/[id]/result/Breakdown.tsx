'use client';
import { useTranslations } from 'next-intl';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { Icon } from '@/libs/components/icons';
import { Section } from '@/libs/components/ui';
import { useFormat } from '@/libs/hooks/useFormat';
import { groupItems, type Scenario, type WageItem } from '../../result';

const Formula = ({ item, showMonth }: { item: WageItem; showMonth: boolean }) => {
	const t = useTranslations('result');
	const { won, duration, monthShort } = useFormat();
	const { month, amount, hourlyRate, minutes, multiplier, alternativeAmount } = item;
	const values = hourlyRate && minutes ? { rate: won(hourlyRate), hours: duration(minutes) } : null;
	return (
		<Box>
			<Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
				<Box component="span">
					{showMonth && month && `${monthShort(month)} · `}
					{values &&
						(multiplier && multiplier !== 1 ? t('formulaRate', { ...values, multiplier }) : t('formula', values))}
				</Box>
				<Box component="strong" sx={{ whiteSpace: 'nowrap' }}>
					{won(amount)}
				</Box>
			</Box>
			{alternativeAmount !== null && alternativeAmount !== undefined && (
				<Box sx={{ fontSize: 14, color: 'text.secondary' }}>{t('alternative', { amount: won(alternativeAmount) })}</Box>
			)}
		</Box>
	);
};

/** Every amount with the numbers behind it, a plain explanation and the law it follows. */
export const Breakdown = ({ scenario }: { scenario: Scenario }) => {
	const t = useTranslations('result');
	const common = useTranslations('common');
	const { won } = useFormat();
	return (
		<Section divided title={t('breakdown')} sx={{ gap: 0.5 }}>
			{groupItems(scenario.items).map(({ type, amount, needsReview, items }) => {
				const sources = new Map(items.flatMap((item) => item.sources).map((source) => [source.title, source]));
				return (
					<Accordion
						key={`${type}${needsReview}`}
						disableGutters
						elevation={0}
						sx={{ bgcolor: 'transparent', borderBottom: 1, borderColor: 'divider', '&::before': { display: 'none' } }}
					>
						<AccordionSummary expandIcon={<Icon name="down" size={20} />} sx={{ px: 0 }}>
							<Box sx={{ flex: 1, pr: 1.5 }}>
								<Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, fontWeight: 700 }}>
									<span>{t(`items.${type as 'OVERTIME'}`)}</span>
									<Box component="span" sx={{ whiteSpace: 'nowrap' }}>
										{won(amount)}
									</Box>
								</Box>
								<Box sx={{ fontSize: 14, color: 'text.secondary' }}>{t(needsReview ? 'review' : 'why')}</Box>
							</Box>
						</AccordionSummary>
						<AccordionDetails sx={{ px: 2, py: 1.75, mb: 1.5, borderRadius: 1, bgcolor: 'surface.soft' }}>
							<Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
								{items.map((item, i) => (
									// Items never move, and one month can hold two of the same kind.
									// oxlint-disable-next-line react/no-array-index-key
									<Formula key={i} item={item} showMonth={scenario.months.length > 1} />
								))}
								<Typography variant="body2" sx={{ color: 'text.secondary' }}>
									{t(`explain.${type as 'OVERTIME'}`)}
								</Typography>
								{[...sources.values()].map(({ title, url }) => (
									<Link
										key={title}
										href={url}
										target="_blank"
										rel="noreferrer"
										sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: 14 }}
									>
										{title}
										<Icon name="external" size={16} />
										<Box
											component="span"
											sx={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}
										>
											{common('newWindow')}
										</Box>
									</Link>
								))}
							</Box>
						</AccordionDetails>
					</Accordion>
				);
			})}
		</Section>
	);
};
