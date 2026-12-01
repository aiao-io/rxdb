import { expect, test } from '@playwright/test';
import { createHash } from 'node:crypto';
import { runMultimodalProviderAcceptance } from '../scripts/multimodal-provider-acceptance.mjs';
import { installMediaFixture } from './multimodal-fixture.ts';

test('正式验收流程能在模拟供应商下单独完成配音、结算、下载和作品回查', async ({ baseURL, request }, testInfo) => {
  const manifest = await request.get('/offline-manifest.json');
  expect(manifest.ok()).toBe(true);
  const settings = {
    origin: baseURL,
    release: '92883918-76ac-47de-a424-4bc5af23bee9',
    manifestSha256: createHash('sha256').update(await manifest.body()).digest('hex'),
    operation: 'tts'
  };
  const [tts, ...others] = await runMultimodalProviderAcceptance(
    settings,
    testInfo.outputPath('receipts'),
    installMediaFixture
  );
  expect(others).toHaveLength(0);
  expect(tts).toMatchObject({
    operation: 'text-to-speech',
    phase: 'verified',
    generationRequests: 1,
    credits: { cost: 2, ledgerEntries: 1 },
    library: { status: 'verified' },
    download: { sha256: tts.manifest.sha256 }
  });
});
