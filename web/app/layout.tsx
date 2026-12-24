import '@fontsource/gothic-a1/500.css';
import '@fontsource/gothic-a1/700.css';
import '@fontsource/gothic-a1/800.css';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import { Shell } from '@/libs/components/Shell';
import { isDemo } from '@/libs/demo';
import { SESSION_COOKIE } from '@/libs/session';
import { Providers } from './providers';

export const generateMetadata = async (): Promise<Metadata> => {
	const t = await getTranslations('common');
	return { title: { default: 'WonBack', template: '%s · WonBack' }, description: t('appDesc') };
};

export const viewport: Viewport = {
	themeColor: [
		{ media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
		{ media: '(prefers-color-scheme: dark)', color: '#10141B' },
	],
};

const RootLayout = async ({ children }: { children: ReactNode }) => (
	// The colour scheme is set by a script before the first paint, so the attribute differs from the server's.
	<html lang={await getLocale()} suppressHydrationWarning>
		<body>
			<InitColorSchemeScript attribute="data-theme" defaultMode="system" />
			<AppRouterCacheProvider>
				<NextIntlClientProvider>
					<Providers>
						<Shell isLoggedIn={(await cookies()).has(SESSION_COOKIE)} isDemo={isDemo()}>
							{children}
						</Shell>
					</Providers>
				</NextIntlClientProvider>
			</AppRouterCacheProvider>
		</body>
	</html>
);

export default RootLayout;
