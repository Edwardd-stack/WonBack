import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    globalSetup: ['./test/mongo.global-setup.ts'],
    setupFiles: ['./test/e2e.setup.ts'],
    // Every file creates its own database with all indexes. On macOS each index waits for the disk, so too many
    // files at the same time would all wait for each other.
    maxWorkers: 4,
    hookTimeout: 30_000,
  },
});
