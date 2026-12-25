import { defineConfig } from 'vitest/config';

/** `npm run ai:accuracy`: asks the real Gemini, so it is kept apart from the tests. */
export default defineConfig({
	resolve: { tsconfigPaths: true },
	test: {
		root: './',
		include: ['test/ai-accuracy/accuracy.run.ts'],
		// Retries wait for the limits of a free key.
		testTimeout: 60 * 60_000,
		disableConsoleIntercept: true,
	},
});
