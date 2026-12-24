'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { LOCALE_COOKIE, LOCALE_NAMES, LOCALES, type Locale } from '@/i18n/locale';
import { Icon } from './icons';

const YEAR = 365 * 24 * 60 * 60;

export const LanguageMenu = () => {
	const t = useTranslations('nav');
	const locale = useLocale();
	const router = useRouter();
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const [isPending, startTransition] = useTransition();

	const choose = (next: Locale) => {
		setAnchor(null);
		document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${YEAR}; samesite=lax`;
		startTransition(() => router.refresh());
	};

	return (
		<>
			<Button
				size="small"
				color="inherit"
				variant="text"
				disabled={isPending}
				aria-label={t('language', { name: LOCALE_NAMES[locale] })}
				aria-haspopup="menu"
				aria-expanded={anchor !== null}
				onClick={({ currentTarget }) => setAnchor(currentTarget)}
				sx={{ px: 1, gap: 0.5, minWidth: 0, color: 'text.primary' }}
			>
				{LOCALE_NAMES[locale]}
				<Icon name="down" size={18} />
			</Button>
			<Menu
				anchorEl={anchor}
				open={anchor !== null}
				onClose={() => setAnchor(null)}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
				transformOrigin={{ vertical: 'top', horizontal: 'right' }}
			>
				{LOCALES.map((option) => (
					<MenuItem
						key={option}
						lang={option}
						selected={option === locale}
						onClick={() => choose(option)}
						sx={{
							minHeight: 48,
							minWidth: 176,
							justifyContent: 'space-between',
							fontWeight: option === locale ? 700 : 500,
						}}
					>
						{LOCALE_NAMES[option]}
						{option === locale && <Icon name="check" size={18} />}
					</MenuItem>
				))}
			</Menu>
		</>
	);
};
