import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['script.js'],
      thresholds: {
        lines:     90,
        functions: 90,
        branches:  90,
        statements: 90,
      },
    },
  },
});
