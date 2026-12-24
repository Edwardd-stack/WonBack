'use client';
import { useTranslations } from 'next-intl';
import IconButton from '@mui/material/IconButton';
import { useColorScheme } from '@mui/material/styles';
import { Icon } from './icons';

/** Follows the phone until the first press. After that the choice is kept in this browser. */
export const ThemeButton = () => {
	const t = useTranslations('nav');
	const { mode, systemMode, setMode } = useColorScheme();
	const isDark = (mode === 'system' ? systemMode : mode) === 'dark';
	return (
		<IconButton aria-label={t(isDark ? 'toLight' : 'toDark')} onClick={() => setMode(isDark ? 'light' : 'dark')}>
			<Icon name={isDark ? 'sun' : 'moon'} />
		</IconButton>
	);
};
