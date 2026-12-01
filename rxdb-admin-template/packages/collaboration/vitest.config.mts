import { defineConfig } from 'vitest/config';

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../../node_modules/.vite/rxdb-admin-template/packages/collaboration',
  test: {
    name: 'admin-collaboration',
    watch: false,
    globals: true,
    environment: 'node',
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    exclude: ['src/**/*.integration.spec.ts'],
    // 不少用例起 PGlite 内存库或载入整份构建产物：单独跑一两秒，全量并行时排队过默认的 5 秒
    testTimeout: 15_000,
    reporters: ['default'],
    coverage: {
      reportsDirectory: './test-output/vitest/coverage',
      provider: 'v8' as const
    }
  }
}));
