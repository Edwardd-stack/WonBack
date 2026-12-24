'use client';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { errorKeyOf } from '@/apollo/client';
import { Icon, type IconName } from './icons';

/** Narrow by default. `wide` puts the children into two columns on a large screen. */
export const Page = ({
	title,
	back,
	wide,
	children,
}: {
	title?: ReactNode;
	back?: string;
	wide?: boolean;
	children: ReactNode;
}) => {
	const t = useTranslations('common');
	return (
		<Box sx={{ maxWidth: wide ? { xs: 560, md: 1080 } : 560, mx: 'auto', pt: { xs: 1, md: 4 } }}>
			{title && (
				<Box sx={{ display: 'flex', alignItems: 'center', minHeight: 44, pl: back ? 1.5 : 3, pr: 3, mb: 1 }}>
					{back && (
						<IconButton href={back} aria-label={t('back')}>
							<Icon name="left" />
						</IconButton>
					)}
					<Typography variant="h1">{title}</Typography>
				</Box>
			)}
			{children}
		</Box>
	);
};

export const Section = ({
	title,
	action,
	divided,
	children,
	sx,
}: {
	title?: ReactNode;
	action?: ReactNode;
	/** A band above the section, thick on a phone. */
	divided?: boolean;
	children: ReactNode;
	sx?: SxProps<Theme>;
}) => (
	<Box
		component="section"
		sx={
			[
				{ px: 3, py: 3, display: 'flex', flexDirection: 'column', gap: 1.5 },
				divided
					? { borderTop: { xs: '10px solid', md: '1px solid' }, borderColor: { xs: 'surface.soft', md: 'divider' } }
					: {},
				...(Array.isArray(sx) ? (sx as SxProps<Theme>[]) : [sx]),
			] as SxProps<Theme>
		}
	>
		{title && (
			<Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2 }}>
				<Typography variant="h2">{title}</Typography>
				{action}
			</Box>
		)}
		{children}
	</Box>
);

export const Row = ({ label, children, mark }: { label: ReactNode; children: ReactNode; mark?: string }) => (
	<Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1.5 }}>
		<Box component="span" sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 1 }}>
			{mark && <Mark color={mark} />}
			{label}
		</Box>
		<Box component="span" sx={{ fontWeight: 700, textAlign: 'right' }}>
			{children}
		</Box>
	</Box>
);

/** The small square that names a colour of the bars. */
export const Mark = ({ color }: { color: string }) => (
	<Box component="span" aria-hidden sx={{ width: 12, height: 12, borderRadius: '4px', bgcolor: color, flex: 'none' }} />
);

export const Tag = ({ icon, children }: { icon?: IconName; children: ReactNode }) => (
	<Box
		component="span"
		sx={{
			alignSelf: 'flex-start',
			justifySelf: 'start',
			display: 'inline-flex',
			alignItems: 'center',
			gap: 0.75,
			px: 1.5,
			py: 0.75,
			borderRadius: 4,
			bgcolor: 'surface.badge',
			color: 'primary.light',
			fontSize: 14,
			fontWeight: 700,
			lineHeight: 1.3,
		}}
	>
		{icon && <Icon name={icon} size={18} />}
		{children}
	</Box>
);

/** A row that leads somewhere. */
export const LinkCard = ({
	href,
	title,
	text,
	icon,
	aside,
}: {
	href: string;
	title: ReactNode;
	text?: ReactNode;
	icon?: IconName;
	aside?: ReactNode;
}) => (
	<Box
		component={Link}
		href={href}
		sx={{
			px: 2,
			py: 1.75,
			borderRadius: 1,
			bgcolor: 'surface.soft',
			color: 'text.primary',
			textDecoration: 'none',
			display: 'flex',
			alignItems: 'center',
			gap: 1.5,
			'&:hover': { bgcolor: 'surface.badge' },
		}}
	>
		{icon && <Icon name={icon} />}
		<Box sx={{ flex: 1, minWidth: 0 }}>
			<Box sx={{ fontWeight: 700 }}>{title}</Box>
			{text && <Box sx={{ fontSize: 14, color: 'text.secondary' }}>{text}</Box>}
		</Box>
		{aside}
		<Icon name="right" size={20} />
	</Box>
);

export const Empty = ({
	title,
	text,
	href,
	action,
}: {
	title: string;
	text: string;
	href?: string;
	action?: string;
}) => (
	<Box sx={{ px: 3, py: 4, display: 'flex', flexDirection: 'column', gap: 1 }}>
		<Typography variant="h1" component="h2" sx={{ whiteSpace: 'pre-line' }}>
			{title}
		</Typography>
		<Typography sx={{ color: 'text.secondary' }}>{text}</Typography>
		{href && action && (
			<Button href={href} variant="contained" sx={{ mt: 2 }}>
				{action}
			</Button>
		)}
	</Box>
);

export const Loading = () => {
	const t = useTranslations('common');
	return (
		<Box component="output" aria-label={t('loading')} sx={{ display: 'grid', placeItems: 'center', py: 8 }}>
			<CircularProgress size={32} />
		</Box>
	);
};

export const useErrorText = () => {
	const t = useTranslations('error');
	return (error: unknown): string => {
		const key = errorKeyOf(error);
		return t.has(key as 'UNKNOWN') ? t(key as 'UNKNOWN') : t('UNKNOWN');
	};
};

export const ErrorNote = ({ error, onRetry }: { error: unknown; onRetry?: () => unknown }) => {
	const t = useTranslations('common');
	const textOf = useErrorText();
	if (!error) return null;
	return (
		<Alert
			severity="error"
			variant="outlined"
			action={
				onRetry && (
					<Button color="inherit" size="small" onClick={() => void onRetry()}>
						{t('retry')}
					</Button>
				)
			}
		>
			{textOf(error)}
		</Alert>
	);
};

export const Note = ({ icon = 'info', children }: { icon?: IconName; children: ReactNode }) => (
	<Box
		sx={{
			display: 'flex',
			gap: 1.25,
			p: 2,
			borderRadius: 1,
			bgcolor: 'surface.soft',
			color: 'text.secondary',
			fontSize: 15,
		}}
	>
		<Icon name={icon} size={20} />
		<Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
	</Box>
);
