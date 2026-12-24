/** The website of `npm run demo`. Read on the server only, for every request. */
export const isDemo = () => process.env.DEMO_MODE === 'true';

/** Made by `server/scripts/demo.mjs`. Not secret: they exist only in the temporary database. */
export const DEMO_ACCOUNTS = [
	{ role: 'USER', memberNick: 'demo_worker' },
	{ role: 'AGENT', memberNick: 'demo_agent' },
	{ role: 'ADMIN', memberNick: 'demo_admin' },
] as const;
export const DEMO_PASSWORD = 'wonback-demo';
