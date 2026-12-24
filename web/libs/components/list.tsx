'use client';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Pagination from '@mui/material/Pagination';
import { SelectField } from './fields';

const ALL = 'ALL';

/** A choice that can also be left open. */
export const Filter = <T extends string>({
	label,
	value,
	onChange,
	options,
}: {
	label: string;
	value: T | undefined;
	onChange: (value: T | undefined) => void;
	options: { value: T; label: string }[];
}) => {
	const t = useTranslations('common');
	return (
		<SelectField<T | typeof ALL>
			label={label}
			size="small"
			value={value ?? ALL}
			onChange={(next) => onChange(next === ALL ? undefined : next)}
			options={[{ value: ALL, label: t('all') }, ...options]}
		/>
	);
};

export const PAGE_SIZE = 20;

export const Pager = ({ page, total, onChange }: { page: number; total: number; onChange: (page: number) => void }) => {
	const count = Math.ceil(total / PAGE_SIZE);
	if (count < 2) return null;
	return (
		<Box sx={{ display: 'grid', placeItems: 'center', pt: 2 }}>
			<Pagination {...{ page, count }} onChange={(_, next) => onChange(next)} />
		</Box>
	);
};
