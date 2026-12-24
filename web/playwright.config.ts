import { defineConfig, devices } from '@playwright/test';

const WEB_PORT = 3100;
const API_PORT = 3103;
const API_URL = `http://localhost:${API_PORT}`;

/**
 * The real API on a temporary database (`npm run demo` in `server`) and the built website.
 * Own ports, so it can run next to the development servers. Uses the installed Chrome.
 */
export default defineConfig({
	testDir: './e2e',
	timeout: 60_000,
	workers: 2,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? 'github' : 'list',
	use: { baseURL: `http://localhost:${WEB_PORT}`, channel: 'chrome', locale: 'ko-KR', trace: 'retain-on-failure' },
	projects: [
		{ name: 'phone', use: { ...devices['Pixel 7'], channel: 'chrome' } },
		{ name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
	],
	webServer: [
		{
			command: 'npm run demo',
			cwd: '../server',
			env: { PORT_API: String(API_PORT) },
			// Answers only after the sample data is complete.
			wait: { stdout: /demo_worker/ },
			timeout: 120_000,
			gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
		},
		{
			command: `npm run build && npx next start --port ${WEB_PORT}`,
			env: { API_URL, DEMO_MODE: 'true' },
			url: `http://localhost:${WEB_PORT}/rules`,
			timeout: 180_000,
		},
	],
});
