/// <reference types="vitest" />
import angular from '@analogjs/vite-plugin-angular';
import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/aiao-media-admin-test',
  plugins: [angular({ tsconfig: `${import.meta.dirname}/tsconfig.spec.json` })],
  resolve: {
    alias: [
      {
        find: '@aiao/rx-admin-angular',
        replacement: resolve(import.meta.dirname, '../../../packages/rx-admin-angular/src/index.ts')
      },
      {
        find: '@aiao/rx-i18n-angular',
        replacement: resolve(import.meta.dirname, '../../../packages/rx-i18n-angular/src/index.ts')
      },
      {
        find: '@aiao/rx-model-angular',
        replacement: resolve(import.meta.dirname, '../../../packages/rx-model-angular/src/index.ts')
      },
      {
        find: '@aiao/rx-model/headless',
        replacement: resolve(import.meta.dirname, '../../../packages/rx-model/src/headless.ts')
      },
      {
        find: '@aiao/rx-model',
        replacement: resolve(import.meta.dirname, '../../../packages/rx-model/src/index.ts')
      },
      { find: '@aiao/rx', replacement: resolve(import.meta.dirname, '../../../packages/rx/src/index.ts') },
      {
        find: '@aiao/rx-angular',
        replacement: resolve(import.meta.dirname, '../../../packages/rx-angular/src/index.ts')
      },
      {
        find: '@aiao/rx-i18n',
        replacement: resolve(import.meta.dirname, '../../../packages/rx-i18n/src/index.ts')
      },
      {
        find: '@aiao/rx-plugin-history',
        replacement: resolve(import.meta.dirname, '../../../packages/rx-plugin-history/src/index.ts')
      },
      { find: '@aiao/utils', replacement: resolve(import.meta.dirname, '../../../packages/utils/src/index.ts') }
    ]
  },
  test: {
    name: 'aiao-media-admin',
    watch: false,
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/test-setup.ts'],
    include: ['src/**/*.spec.ts'],
    reporters: ['default']
  }
});
