import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['backend/tests/**/*.test.ts'],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/Everest-Pasal-Web/**',
      '**/client-repos/**',
      '**/frontend/**',
    ],
    fileParallelism: false,
    testTimeout: 30000,
  },
});
