import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    globalSetup: ['./test/mongo.global-setup.ts'],
    setupFiles: ['./test/e2e.setup.ts'],
    hookTimeout: 30_000,
  },
});
