import assert from 'node:assert/strict';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { expect } from 'playwright/test';
import { clockOffsetBounds, conservativeLatency } from '../test-support/clock-calibration.mjs';
import { pairedOverlay } from './paired-overlay.mjs';

test('已授权目标按实际 GitHub origin 和检出分支匹配本地工作树', async t => {
  const {
    root,
    git,
    gateway,
    page,
    external,
    launch,
    win,
    openTerminal,
    runInShell,
    xtermText,
    coding,
    inspect,
    sampleClock
  } = await pairedOverlay(t);
  await coding.getByRole('button', { name: 'Open local checkout' }).click({ timeout: 5000 });
  await expect(win('github').locator('[data-github-repository-name]')).toHaveText('Overlay Local');
  await launch('cladue');
  await writeFile(join(root, 'edit.txt'), 'updated\n');
  await rm(join(root, 'delete.txt'));
  await writeFile(join(root, 'remote.txt'), 'first');
  const sync = coding.getByRole('button', { name: 'Refresh remote changes' });
  await sync.click({ timeout: 5000 });
  await expect(coding.locator('[data-overlay-path="edit.txt"]')).toContainText('Modified');
  await expect(coding.locator('[data-overlay-path="delete.txt"]')).toContainText('Deleted');
  const overlay = coding.locator('[data-overlay-path="remote.txt"]');
  await expect(overlay).toContainText((await git('hash-object', 'remote.txt')).stdout.trim());
  await writeFile(join(root, 'remote.txt'), 'overlay-payload-fixture-63f19a');
  await sync.click();
  await expect(overlay).toHaveCount(1);
  await expect(overlay).toContainText((await git('hash-object', 'remote.txt')).stdout.trim());
  await overlay.getByRole('button', { name: 'Preview text' }).click();
  await expect(coding.locator('[data-overlay-preview]')).toHaveText('overlay-payload-fixture-63f19a');
  await writeFile(join(root, 'remote.txt'), 'third');
  await overlay.getByRole('button', { name: 'Preview text' }).click();
  await expect(coding.getByRole('alert')).toBeVisible();
  await expect(coding.locator('[data-overlay-preview]')).toHaveCount(0);
  await coding.getByLabel('Live updates', { exact: true }).check({ timeout: 5000 });
  await writeFile(join(root, 'live.txt'), 'from heartbeat');
  await expect(coding.locator('[data-overlay-path="live.txt"]')).toContainText('Added');
  const before = await sampleClock();
  const samples = [];
  for (let index = 0; index < 30; index++) {
    await writeFile(join(root, 'live.txt'), `capture-${index}`);
    const oid = (await git('hash-object', 'live.txt')).stdout.trim();
    const observed = await page.waitForFunction(
      expected => {
        const row = document.querySelector('[data-overlay-path="live.txt"]');
        if (row?.querySelector('code')?.textContent !== expected) return null;
        return { browserEnd: Date.now(), gatewayStart: Number(row.getAttribute('data-overlay-captured')) };
      },
      oid,
      { polling: 'raf', timeout: 5000 }
    );
    samples.push(await observed.jsonValue());
    await observed.dispose();
  }
  const clock = [...before, ...(await sampleClock())];
  const bounds = clockOffsetBounds(clock);
  const upperSamplesMs = samples.map(({ gatewayStart, browserEnd }) =>
    conservativeLatency(gatewayStart, browserEnd, bounds)
  );
  const p95UpperMs = upperSamplesMs.toSorted((a, b) => a - b)[28];
  console.log(
    JSON.stringify({ measurement: 'loopback-capture-to-render', clock, bounds, samples, upperSamplesMs, p95UpperMs })
  );
  assert.ok(bounds.lowerMs <= 0 && bounds.upperMs >= 0);
  assert.ok(upperSamplesMs.every(ms => ms >= 0));
  assert.ok(p95UpperMs <= 500);
  await coding.getByLabel('Live updates', { exact: true }).uncheck();
  await git('add', '-A');
  await git(
    '-c',
    'user.name=Fixture',
    '-c',
    'user.email=test@example.invalid',
    '-c',
    'commit.gpgsign=false',
    'commit',
    '-m',
    'remote'
  );
  await page.reload();
  await win('coding').waitFor();
  const restored = win('coding');
  await restored.getByRole('combobox', { name: 'Target', exact: true }).click();
  await page.getByRole('option').filter({ hasText: gateway.url }).click();
  await restored.locator('input[type="password"]').fill(gateway.issue());
  await restored.getByRole('button', { name: 'Connect', exact: true }).click();
  await restored.getByRole('button', { name: 'Workspace', exact: true }).click();
  await inspect.click();
  await sync.click();
  await expect(overlay).toContainText('Gone from the remote working tree');
  await openTerminal();
  assert.ok(
    await runInShell(
      'cd "$HOME/Documents/GitHub/Overlay Local" && echo updated > edit.txt && git add edit.txt && git commit -m overlaycleanup',
      /\[main [a-f0-9]+\] overlaycleanup/
    ),
    await xtermText()
  );
  await win('terminal').locator('.tl .c').dispatchEvent('click');
  await sync.click();
  await expect(coding.locator('[data-overlay-path="edit.txt"]')).toHaveCount(0);
  await expect(overlay).toContainText('Gone from the remote working tree');
  await sync.click();
  await expect(coding.locator('[data-overlay-path="edit.txt"]')).toHaveCount(0);
  await git('switch', '-c', 'feature/other');
  await inspect.click();
  await expect(coding).toContainText('feature/other');
  await expect(
    coding.getByRole('complementary', { name: 'Workspace', exact: true }).getByRole('listitem')
  ).toContainText('Choose a host project with the same GitHub repository and branch.');
  await coding.getByRole('button', { name: 'Open clone dialog' }).click();
  const clone = page.getByRole('dialog', { name: 'Clone a Repository' });
  await expect(clone.locator('[data-github-repository]')).toHaveValue('example/notebook');
  await expect(clone.locator('[data-github-branch]')).toHaveValue('feature/other');
  await clone.getByRole('button', { name: 'Close repository dialog' }).click();
  await launch('Disk Utility');
  const downloading = page.waitForEvent('download');
  await win('diskutil').getByRole('button', { name: 'Export Backup', exact: true }).click();
  const archive = await readFile(await (await downloading).path());
  assert.ok(archive.subarray(0, 22).toString().startsWith('AIAO-DESKTOP-BACKUP/1\n'));
  assert.ok(archive.includes(Buffer.from('desktop$system_preference')));
  for (const marker of ['working_tree_overlay', 'overlay-payload-fixture-63f19a'])
    assert.equal(archive.includes(Buffer.from(marker)), false);
  assert.deepEqual(external, []);
});
