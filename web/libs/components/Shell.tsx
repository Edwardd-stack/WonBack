'use client';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@apollo/client/react';
import { useTranslations } from 'next-intl';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import { GET_UNREAD_COUNT } from '@/apollo/user/query';
import { Icon, type IconName } from './icons';
import { LanguageMenu } from './LanguageMenu';
import { ThemeButton } from './ThemeButton';

const LINKS = [
	{ href: '/my', key: 'home', icon: 'home' },
	{ href: '/my/worklogs', key: 'workLogs', icon: 'calendar' },
	{ href: '/my/cases', key: 'cases', icon: 'won' },
	{ href: '/my/evidences', key: 'evidences', icon: 'file' },
] as const satisfies { href: string; key: string; icon: IconName }[];

const POLL = 60_000;

const isCurrent = (pathname: string, href: string) =>
	href === '/my' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

const Notifications = () => {
	const t = useTranslations('nav');
	const { data } = useQuery(GET_UNREAD_COUNT, { pollInterval: POLL });
	const count = data?.getUnreadNotificationCount ?? 0;
	return (
		<IconButton
			component={Link}
			href="/my/notifications"
			aria-label={count > 0 ? t('unread', { n: count }) : t('notifications')}
		>
			<Badge color="primary" variant="dot" invisible={count === 0}>
				<Icon name="bell" />
			</Badge>
		</IconButton>
	);
};

export const Shell = ({ isLoggedIn, children }: { isLoggedIn: boolean; children: ReactNode }) => {
	const t = useTranslations('nav');
	const pathname = usePathname();

	return (
		<Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
			<Box
				component="a"
				href="#content"
				sx={{
					position: 'absolute',
					left: -9999,
					zIndex: 10,
					'&:focus': { left: 8, top: 8, p: 1.5, bgcolor: 'background.paper', color: 'primary.light' },
				}}
			>
				{t('skip')}
			</Box>
			<Box
				component="header"
				sx={{
					position: 'sticky',
					top: 0,
					zIndex: 5,
					bgcolor: 'background.default',
					borderBottom: { md: 1 },
					borderColor: { md: 'divider' },
				}}
			>
				<Box
					sx={{
						maxWidth: 1080,
						mx: 'auto',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
						pl: 3,
						pr: 1.5,
						py: 1,
					}}
				>
					<Box
						component={Link}
						href={isLoggedIn ? '/my' : '/'}
						sx={{
							fontSize: 20,
							fontWeight: 800,
							letterSpacing: '-0.02em',
							color: 'text.primary',
							textDecoration: 'none',
							py: 1,
						}}
					>
						WonBack
					</Box>
					{isLoggedIn && (
						<Box component="nav" aria-label={t('menu')} sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5 }}>
							{LINKS.map(({ href, key }) => {
								const current = isCurrent(pathname, href);
								return (
									<Button
										key={href}
										component={Link}
										href={href}
										size="small"
										variant="text"
										aria-current={current ? 'page' : undefined}
										sx={{ color: current ? 'primary.light' : 'text.secondary' }}
									>
										{t(key)}
									</Button>
								);
							})}
						</Box>
					)}
					<Box sx={{ display: 'flex', alignItems: 'center' }}>
						<LanguageMenu />
						<ThemeButton />
						{isLoggedIn ? (
							<>
								<Notifications />
								<IconButton component={Link} href="/my/account" aria-label={t('account')}>
									<Icon name="user" />
								</IconButton>
							</>
						) : (
							pathname !== '/account/join' && (
								<Button component={Link} href="/account/join?mode=login" size="small" variant="text">
									{t('login')}
								</Button>
							)
						)}
					</Box>
				</Box>
			</Box>
			<Box component="main" id="content" sx={{ flex: 1, pb: isLoggedIn ? { xs: 12, md: 6 } : 6 }}>
				{children}
			</Box>
			{isLoggedIn && (
				<Box
					component="nav"
					aria-label={t('menu')}
					sx={{
						position: 'fixed',
						insetInline: 0,
						bottom: 0,
						zIndex: 5,
						display: { xs: 'grid', md: 'none' },
						gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
						bgcolor: 'background.default',
						borderTop: 1,
						borderColor: 'divider',
						px: 1,
						pt: 0.5,
						pb: 'max(8px, env(safe-area-inset-bottom))',
					}}
				>
					{LINKS.map(({ href, key, icon }) => {
						const current = isCurrent(pathname, href);
						return (
							<Box
								key={href}
								component={Link}
								href={href}
								aria-current={current ? 'page' : undefined}
								sx={{
									minHeight: 56,
									display: 'flex',
									flexDirection: 'column',
									alignItems: 'center',
									justifyContent: 'center',
									gap: 0.5,
									fontSize: 13,
									fontWeight: current ? 700 : 500,
									color: current ? 'primary.light' : 'text.secondary',
									textDecoration: 'none',
								}}
							>
								<Icon name={icon} />
								{t(key)}
							</Box>
						);
					})}
				</Box>
			)}
		</Box>
	);
};
