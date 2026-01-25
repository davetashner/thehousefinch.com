import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.{test,spec}.{js,ts}'],
    exclude: ['tests/e2e/**/*', 'node_modules/**/*'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'json-summary'],
      include: ['sanity/lib/**/*.ts'],
      exclude: [
        'node_modules/',
        'tests/',
        'dist/',
        '.astro/',
        '**/*.config.*',
        '**/*.d.ts',
        'scripts/',
        'src/**/*.astro',
      ],
      thresholds: {
        statements: 60,
        branches: 60,
        functions: 60,
        lines: 60,
      },
    },
  },
});
