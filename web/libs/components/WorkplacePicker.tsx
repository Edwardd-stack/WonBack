'use client';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import type { useWorkplace } from '../hooks/useWorkplace';
import { SelectField } from './fields';

/** Nothing to choose with one workplace. */
export const WorkplacePicker = ({ workplaces, workplace, select }: ReturnType<typeof useWorkplace>) => {
	const t = useTranslations('workplace');
	if (workplaces.length < 2 || !workplace) return null;
	return (
		<Box sx={{ px: 3, pb: 2 }}>
			<SelectField
				label={t('select')}
				value={workplace._id}
				onChange={select}
				options={workplaces.map(({ _id, workplaceName }) => ({ value: _id, label: workplaceName }))}
			/>
		</Box>
	);
};
