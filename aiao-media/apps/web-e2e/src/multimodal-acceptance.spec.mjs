import { expect, test } from '@playwright/test';
import { createHash } from 'node:crypto';
import { runMultimodalProviderAcceptance } from '../scripts/multimodal-provider-acceptance.mjs';
import { installMediaFixture } from './multimodal-fixture.ts';

for (const [id, operation, cost] of [
  ['tts', 'text-to-speech', 2],
  ['asr', 'speech-to-text', 1],
  ['music', 'text-to-music', 4],
  ['video', 'text-to-video', 8]
]) {
  test(`模拟供应商下 ${id} 可独立生成、结算、下载并在作品库回查`, async ({ baseURL, request }, testInfo) => {
    const manifest = await request.get('/offline-manifest.json');
    expect(manifest.ok()).toBe(true);
    const settings = {
      origin: baseURL,
      release: '92883918-76ac-47de-a424-4bc5af23bee9',
      manifestSha256: createHash('sha256')
        .update(await manifest.body())
        .digest('hex'),
      operation: id
    };
    const records = await runMultimodalProviderAcceptance(
      settings,
      testInfo.outputPath('receipts'),
      installMediaFixture
    );
    expect(records).toHaveLength(1);
    const [record] = records;
    expect(record).toMatchObject({
      operation,
      phase: 'verified',
      generationRequests: 1,
      credits: { cost, ledgerEntries: 1 },
      library: { status: 'verified' },
      download: {
        sha256:
          id === 'asr' ?
            createHash('sha256')
              .update(record.manifest.text + '\n')
              .digest('hex')
          : record.manifest.sha256
      }
    });
  });
}
