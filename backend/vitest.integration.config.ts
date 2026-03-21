import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    root: './src',
    include: ['**/__tests__/**/*.integration.test.ts'],
    clearMocks: true,
    globalSetup: './src/test-utils/globalSetup.ts',
    testTimeout: 15_000,
  },
});
