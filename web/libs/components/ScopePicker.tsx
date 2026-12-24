'use client';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import type { ConsentScope } from '@/gql/graphql';
import { Check } from './fields';
import { Note } from './ui';

export const SCOPES = ['CASE_DETAIL', 'WORK_LOG', 'EVIDENCE', 'PETITION'] as const satisfies ConsentScope[];

/** Nothing is chosen beforehand except the part without which a consultation is not possible. */
export const ScopePicker = ({
	value,
	onChange,
}: {
	value: ConsentScope[];
	onChange: (value: ConsentScope[]) => void;
}) => {
	const t = useTranslations('consult');
	return (
		<Box component="fieldset" sx={{ border: 0, p: 0, m: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
			<Box component="legend" sx={{ p: 0, mb: 1.5, fontWeight: 700 }}>
				{t('scopeTitle')}
			</Box>
			<Box>
				<Box sx={{ fontWeight: 700 }}>{t('scope.CASE_DETAIL')}</Box>
				<Box sx={{ fontSize: 14, color: 'text.secondary' }}>{t('scopeHelp.CASE_DETAIL')}</Box>
			</Box>
			{SCOPES.slice(1).map((scope) => (
				<Check
					key={scope}
					checked={value.includes(scope)}
					onChange={(checked) => onChange(checked ? [...value, scope] : value.filter((item) => item !== scope))}
					label={t(`scope.${scope}`)}
					help={t(`scopeHelp.${scope as 'WORK_LOG'}`)}
				/>
			))}
			<Note icon="lock">{t('scopeNote')}</Note>
		</Box>
	);
};
