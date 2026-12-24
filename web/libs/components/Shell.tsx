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
import type { MemberType } from '@/gql/graphql';
import type { Messages } from 'next-intl';
import { homeOf, HOMES, useRole } from '../hooks/useRole';
import { Icon, type IconName } from './icons';
import { LanguageMenu } from './LanguageMenu';
import { ThemeButton } from './ThemeButton';

interface NavLink {
	href: string;
	key: keyof Messages['nav'];
	icon: IconName;
	/** Only in the menu of a wide screen: a phone has room for five. Its pages lead there as well. */
	isExtra?: boolean;
}

const LINKS: Record<MemberType, NavLink[]> = {
	USER: [
		{ href: '/my', key: 'home', icon: 'home' },
		{ href: '/my/worklogs', key: 'workLogs', icon: 'calendar' },
		{ href: '/my/cases', key: 'cases', icon: 'won' },
		{ href: '/my/evidences', key: 'evidences', icon: 'file' },
		{ href: '/my/consultations', key: 'consultations', icon: 'chat' },
		{ href: '/community', key: 'community', icon: 'people', isExtra: true },
	],
	AGENT: [
		{ href: '/agent', key: 'home', icon: 'home' },
		{ href: '/agent/cases', key: 'openCases', icon: 'won' },
		{ href: '/my/consultations', key: 'consultations', icon: 'chat' },
		{ href: '/community', key: 'community', icon: 'people' },
	],
	ADMIN: [
		{ href: '/admin', key: 'home', icon: 'home' },
		{ href: '/admin/members', key: 'members', icon: 'people' },
		{ href: '/admin/agents', key: 'agents', icon: 'check' },
		{ href: '/admin/cases', key: 'cases', icon: 'won' },
		{ href: '/admin/notices', key: 'notices', icon: 'chat' },
		{ href: '/admin/rules', key: 'rules', icon: 'calendar', isExtra: true },
		{ href: '/admin/articles', key: 'articles', icon: 'chat', isExtra: true },
	],
};

const POLL = 60_000;

const isCurrent = (pathname: string, href: string) =>
	Object.values(HOMES).includes(href) ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

const Notifications = () => {
	const t = useTranslations('nav');
	const { data } = useQuery(GET_UNREAD_COUNT, { pollInterval: POLL });
	const count = data?.getUnreadNotificationCount ?? 0;
	return (
		<IconButton href="/my/notifications" aria-label={count > 0 ? t('unread', { n: count }) : t('notifications')}>
			<Badge color="primary" variant="dot" invisible={count === 0}>
				<Icon name="bell" />
			</Badge>
		</IconButton>
	);
};

export const Shell = ({
	isLoggedIn,
	isDemo,
	children,
}: {
	isLoggedIn: boolean;
	isDemo: boolean;
	children: ReactNode;
}) => {
	const t = useTranslations('nav');
	const pathname = usePathname();
	const role = useRole(!isLoggedIn);
	const links = role ? LINKS[role] : [];
	const mainLinks = links.filter(({ isExtra }) => !isExtra);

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
			{isDemo && (
				<Box
					sx={{ bgcolor: 'surface.badge', color: 'primary.light', fontSize: 14, textAlign: 'center', px: 3, py: 0.75 }}
				>
					{t('demo')}
				</Box>
			)}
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
						href={isLoggedIn ? homeOf(role) : '/'}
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
							{links.map(({ href, key }) => {
								const current = isCurrent(pathname, href);
								return (
									<Button
										key={href}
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
								<IconButton href="/my/account" aria-label={t('account')}>
									<Icon name="user" />
								</IconButton>
							</>
						) : (
							pathname !== '/account/join' && (
								<Button href="/account/join?mode=login" size="small" variant="text">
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
						gridTemplateColumns: `repeat(${mainLinks.length || 1}, minmax(0, 1fr))`,
						bgcolor: 'background.default',
						borderTop: 1,
						borderColor: 'divider',
						px: 1,
						minHeight: 64,
						pt: 0.5,
						pb: 'max(8px, env(safe-area-inset-bottom))',
					}}
				>
					{mainLinks.map(({ href, key, icon }) => {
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
