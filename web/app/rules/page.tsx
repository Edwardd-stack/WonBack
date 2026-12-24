import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { queryPublic } from '@/apollo/server';
import { GET_WAGE_RULES } from '@/apollo/user/query';
import { SourceLink } from '@/libs/components/SourceLink';
import { Note, Page, Row, Section } from '@/libs/components/ui';
import { formatDate, toKstDate } from '@/libs/date';
import { groupDigits } from '@/libs/hooks/useFormat';

const HOUR = 60 * 60;

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getTranslations('rules'))('title') });

const percent = (rate: number) => Math.round(rate * 100);

const RulesPage = async () => {
	const t = await getTranslations('rules');
	const common = await getTranslations('common');
	const errors = await getTranslations('error');
	const rules = (await queryPublic(GET_WAGE_RULES, {}, HOUR))?.getWageRules;
	const today = toKstDate(Date.now());
	const rule = rules?.find(
		({ effectiveFrom, effectiveTo }) => effectiveFrom <= today && today <= (effectiveTo ?? today),
	);
	if (!rules || !rule) {
		return (
			<Page title={t('title')}>
				<Section>
					<Note>{errors('unavailable')}</Note>
				</Section>
			</Page>
		);
	}

	const won = (amount: number) => common('won', { amount: groupDigits(amount) });
	const extra = (rate: number) => t('extra', { n: percent(rate) });
	const sourceOf = (end: string) => rule.ruleSourceUrls.find((url) => decodeURI(url).includes(end));
	const standards = sourceOf('/법령/근로기준법');
	const minimum = sourceOf('/법령/최저임금법');
	const items = [
		{ key: 'minWage', value: won(rule.minHourlyWage), law: '최저임금위원회', url: sourceOf('minimumwage.go.kr') },
		{ key: 'overtime', value: extra(rule.overtimeRate), law: '근로기준법 제56조 제1항', url: standards },
		{ key: 'night', value: extra(rule.nightRate), law: '근로기준법 제56조 제3항', url: standards },
		{
			key: 'holiday',
			value: `${extra(rule.holidayRate)} · ${extra(rule.holidayOver8Rate)}`,
			law: '근로기준법 제56조 제2항',
			url: standards,
		},
		{ key: 'weekly', value: t('weeklyValue'), law: '근로기준법 제55조 제1항', url: standards },
		{
			key: 'probation',
			value: t('percent', { n: percent(rule.probationMinRate) }),
			law: '최저임금법 제5조 제2항',
			url: minimum,
		},
		{
			key: 'interest',
			value: t('yearly', { n: percent(rule.lateInterestRate) }),
			law: '근로기준법 제37조',
			url: standards,
		},
		{
			key: 'limitation',
			value: t('limitationValue', { n: rule.limitationYears }),
			law: '근로기준법 제49조',
			url: standards,
		},
	] as const;

	return (
		<Page title={t('title')}>
			<Section sx={{ pt: 1 }}>
				<Typography sx={{ color: 'text.secondary' }}>{t('intro')}</Typography>
			</Section>
			<Section divided title={t('current', { year: today.slice(0, 4) })} sx={{ gap: 2.5 }}>
				{items.map(({ key, value, law, url }) => (
					<Box key={key} sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
						<Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, fontWeight: 700 }}>
							<span>{t(key)}</span>
							<Box component="span" sx={{ textAlign: 'right' }}>
								{value}
							</Box>
						</Box>
						<Typography variant="body2" sx={{ color: 'text.secondary' }}>
							{t(`${key}Text`)}
						</Typography>
						{url && <SourceLink href={url}>{law}</SourceLink>}
					</Box>
				))}
			</Section>
			<Section divided title={t('years')}>
				{rules.toReversed().map(({ effectiveFrom, minHourlyWage }) => (
					<Row key={effectiveFrom} label={effectiveFrom.slice(0, 4)}>
						{won(minHourlyWage)}
					</Row>
				))}
				<Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
					{t('checked', { date: formatDate(rule.ruleCheckedAt) })} {common('notAdvice')}
				</Typography>
			</Section>
		</Page>
	);
};
export default RulesPage;
