import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { expect } from 'playwright/test';
import { pairedOverlay } from './paired-overlay.mjs';

const maxPreviewBytes = 512 * 1024;
const hashText = text => createHash('sha256').update(text).digest('hex');

// 让一个三字节字符横跨第一个 64 KiB 边界，并在最后一个字节留标记。
const start = 'a'.repeat(65535) + '界';
const exact = start + 'b'.repeat(maxPreviewBytes - Buffer.byteLength(start) - 1) + 'Z';

test('工作树预览完整重组 512 KiB 的文本，超出一字节时提示并保持元数据', async t => {
  const { root, git, coding, external } = await pairedOverlay(t);
  await writeFile(join(root, 'range.txt'), exact);
  await writeFile(join(root, 'oversize.txt'), exact + '!');
  await coding.getByRole('button', { name: 'Refresh remote changes' }).click();
  const boundary = coding.locator('[data-overlay-path="range.txt"]');
  const oversize = coding.locator('[data-overlay-path="oversize.txt"]');
  const gitOid = async name => (await git('hash-object', '--no-filters', name)).stdout.trim();
  await expect(boundary.locator('code')).toHaveText(await gitOid('range.txt'));
  await expect(oversize.locator('code')).toHaveText(await gitOid('oversize.txt'));
  await expect(oversize).toContainText(
    'This file exceeds the 512 KiB overlay limit. Its contents were not synchronized; the metadata stays visible.'
  );
  await expect(oversize.getByRole('button', { name: 'Preview text' })).toHaveCount(0);
  const preview = coding.locator('[data-overlay-preview]');
  await expect(preview).toHaveCount(0);
  await boundary.getByRole('button', { name: 'Preview text' }).press('Enter');
  await expect(preview).toHaveCount(1, { timeout: 15000 });
  const text = await preview.textContent();
  assert.equal(Buffer.byteLength(text), maxPreviewBytes);
  assert.equal(hashText(text), hashText(exact));
  assert.deepEqual(external, []);
});
