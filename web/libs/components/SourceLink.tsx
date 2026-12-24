import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import { Icon } from './icons';

/** A link to an official page, which opens in a new window. */
export const SourceLink = ({ href, children }: { href: string; children: ReactNode }) => {
	const t = useTranslations('common');
	return (
		<Link
			href={href}
			target="_blank"
			rel="noreferrer"
			sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: 14, alignSelf: 'flex-start' }}
		>
			{children}
			<Icon name="external" size={16} />
			<Box
				component="span"
				sx={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' }}
			>
				{t('newWindow')}
			</Box>
		</Link>
	);
};
