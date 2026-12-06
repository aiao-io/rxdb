import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './src',
  outputDir: process.env['AIAO_FIXTURE_RESULTS'],
  projects:
    process.env['AIAO_FIXTURE_BACKEND_RXDB'] === '1' ?
      [{ name: 'backend-rxdb', testMatch: 'backend-rxdb-supabase.spec.mts' }]
    : process.env['AIAO_FIXTURE_SYNC_MANAGEMENT'] === '1' ?
      [
        {
          name: 'sync-management',
          testMatch: 'product-local.spec.mts',
          grep: /同步管理|真实登录不绑定|两台独立设备通过原生 RxDB|离线多次编辑与重开可推送/
        }
      ]
    : [
        { name: 'catalog-preview', testMatch: 'product-local.spec.mts', grep: /目录预览/ },
        { name: 'admin-boundary', testMatch: 'product-local.spec.mts', grep: /后台直连与兼容/ },
        { name: 'capability', testMatch: 'capability-supabase.spec.mts', dependencies: ['catalog-preview'] },
        { name: 'image-generation', testMatch: 'image-generation-supabase.spec.mts', dependencies: ['capability'] }
      ],
  timeout: 120000,
  workers: 1,
  reporter: 'line',
  preserveOutput: 'never',
  use: {
    ...devices['Desktop Chrome'],
    channel: process.env['AIAO_PLAYWRIGHT_CHANNEL'] || 'chrome',
    baseURL: process.env['AIAO_FIXTURE_ORIGIN'],
    actionTimeout: 15000,
    navigationTimeout: 20000,
    serviceWorkers: 'block',
    permissions: ['clipboard-read', 'clipboard-write'],
    trace: 'off',
    screenshot: 'off',
    video: 'off'
  }
});
