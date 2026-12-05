import assert from 'node:assert/strict';
import { test } from 'node:test';
import { expect } from 'playwright/test';
import { pairedOverlay } from './paired-overlay.mjs';

test('授权目标的登记分支可在重开桌面后离线读取', async t => {
  const { git, coding, inspect, page, targetId, external } = await pairedOverlay(t);
  const saved = coding.getByRole('region', { name: 'Saved remote checkouts' });
  await expect(saved.getByText('main', { exact: true })).toBeVisible();
  await git('switch', '-c', 'feature/other');
  await inspect.click();
  await expect(saved.getByText('feature/other', { exact: true })).toBeVisible();
  await page.reload();
  await coding.waitFor();
  await coding.getByRole('combobox').selectOption(targetId);
  await expect(saved.getByText('feature/other', { exact: true })).toBeVisible();
  await expect(saved.getByText('main', { exact: true })).toHaveCount(1);
  await coding.getByRole('combobox').selectOption('');
  await expect(saved).toHaveCount(0);
  assert.deepEqual(external, []);
});
