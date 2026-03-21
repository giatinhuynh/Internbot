import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    root: './src',
    include: ['**/__tests__/**/*.test.ts'],
    exclude: [
      '**/__tests__/**/*.integration.test.ts',
      '**/__tests__/**/*.component.test.ts',
    ],
    clearMocks: true,
  },
});
