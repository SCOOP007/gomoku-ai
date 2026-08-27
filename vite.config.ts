import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative base so the built site also works under a GitHub Pages sub-path (/<repo>/).
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
