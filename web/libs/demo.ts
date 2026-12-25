/** `public` = a demo on the internet, `true` = `npm run demo` on this computer. Read on the server only, for every request. */
export const isPublicDemo = () => process.env.DEMO_MODE === 'public';
export const isDemo = () => isPublicDemo() || process.env.DEMO_MODE === 'true';

/** Made by `server/scripts/sample-data.mjs`. Not secret: they hold only made-up data. */
const DEMO_ACCOUNTS = [
	{ role: 'USER', memberNick: 'demo_worker' },
	{ role: 'AGENT', memberNick: 'demo_agent' },
	{ role: 'ADMIN', memberNick: 'demo_admin' },
] as const;
export type DemoAccount = (typeof DEMO_ACCOUNTS)[number];
export const DEMO_PASSWORD = 'wonback-demo';

/** Nobody can enter as the administrator of the public demo: `demo-seed.mjs` gives that account an unknown password. */
export const getDemoAccounts = (): DemoAccount[] =>
	isDemo() ? DEMO_ACCOUNTS.filter(({ role }) => role !== 'ADMIN' || !isPublicDemo()) : [];
