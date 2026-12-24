'use client';
import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import type { CaseSummaryFieldsFragment } from '@/gql/graphql';
import { Tag } from './ui';

/** A case without anything that tells whose it is. */
export const CaseSummaryCard = ({ item, children }: { item: CaseSummaryFieldsFragment; children?: ReactNode }) => {
	const t = useTranslations('summary');
	const cases = useTranslations('cases');
	const region = useTranslations('region');
	const industry = useTranslations('industry');
	const lang = useTranslations('lang');
	return (
		<Box component="article" sx={{ bgcolor: 'surface.soft', borderRadius: 1, p: 2, display: 'grid', gap: 1 }}>
			<Box sx={{ fontWeight: 700 }}>{item.caseTypes.map((type) => cases(`type.${type}`)).join(' · ')}</Box>
			<Box sx={{ fontSize: 14, color: 'text.secondary' }}>
				{[
					region(item.caseRegion),
					industry(item.caseIndustry),
					lang(item.caseLanguage),
					t('months', { n: item.casePeriodMonths }),
					t(`range.${item.caseAmountRange}`),
				].join(' · ')}
			</Box>
			<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
				<Tag>{cases(`status.${item.caseStatus}`)}</Tag>
				{children}
			</Box>
		</Box>
	);
};
