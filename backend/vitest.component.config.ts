import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    root: './src',
    include: ['**/__tests__/**/*.component.test.ts'],
    clearMocks: true,
    testTimeout: 30_000,
  },
});
