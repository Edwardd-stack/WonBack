import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const config: NextConfig = {
	poweredByHeader: false,
	agentRules: false,
	devIndicators: false,
	experimental: { agentUpgrade: false },
	// Signed links to private files stay on this origin.
	rewrites: () =>
		Promise.resolve([
			{ source: '/files/:path*', destination: `${process.env.API_URL ?? 'http://localhost:3003'}/:path*` },
		]),
	headers: () =>
		Promise.resolve([
			{
				source: '/:path*',
				headers: [
					{ key: 'X-Content-Type-Options', value: 'nosniff' },
					{ key: 'X-Frame-Options', value: 'DENY' },
					{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
				],
			},
		]),
};

export default createNextIntlPlugin('./i18n/request.ts')(config);
