import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { expect } from 'playwright/test';
import { pairedOverlay } from './paired-overlay.mjs';

test('本地先提交时压制相同远程内容，重启网关与桌面后补齐离线改动', async t => {
  const { root, git, gateway, page, win, openTerminal, runInShell, xtermText, targetId, coding, inspect } =
    await pairedOverlay(t, { restartable: true });
  const path = join(root, 'local-first.txt');
  const visible = coding.locator('[data-overlay-path="local-first.txt"]');
  const sync = coding.getByRole('button', { name: 'Refresh remote changes' });
  const marker = join(root, 'checkpoint.txt');
  const checkpoint = coding.locator('[data-overlay-path="checkpoint.txt"]');
  await writeFile(marker, 'before disconnect');
  await writeFile(path, 'echoed\n');
  await sync.click();
  await expect(visible).toHaveCount(1);
  await expect(checkpoint).toContainText((await git('hash-object', 'checkpoint.txt')).stdout.trim());
  await openTerminal();
  assert.ok(
    await runInShell(
      'cd "$HOME/Documents/GitHub/Overlay Local" && echo echoed > local-first.txt && git add local-first.txt && git commit -m localfirst',
      /\[main [a-f0-9]+\] localfirst/
    ),
    await xtermText()
  );
  await win('terminal').locator('.tl .c').dispatchEvent('click');
  await sync.click();
  await expect(visible).toHaveCount(0);
  assert.equal(await readFile(path, 'utf8'), 'echoed\n');
  assert.match((await git('status', '--short')).stdout, /\?\? local-first\.txt/);
  await openTerminal();
  assert.ok(
    await runInShell(
      'cd "$HOME/Documents/GitHub/Overlay Local" && echo local-only > local-first.txt && git add local-first.txt && git commit -m localonly',
      /\[main [a-f0-9]+\] localonly/
    ),
    await xtermText()
  );
  await win('terminal').locator('.tl .c').dispatchEvent('click');
  await sync.click();
  await expect(sync).toBeEnabled();
  assert.equal(await readFile(path, 'utf8'), 'echoed\n');
  await gateway.stop();
  await expect(coding.getByRole('status')).toHaveText('Disconnected');
  await writeFile(marker, 'obsolete');
  await writeFile(marker, 'reconnected');
  const next = await gateway.restart();
  assert.notEqual(next.pid, gateway.pid);
  assert.equal(next.url, gateway.url);
  await page.reload();
  await coding.getByRole('combobox').selectOption(targetId);
  await coding.locator('input[type="password"]').fill(next.code);
  await coding.getByRole('button', { name: 'Connect', exact: true }).click();
  await inspect.click();
  await sync.click();
  await expect(checkpoint).toHaveCount(1);
  await expect(checkpoint).toContainText((await git('hash-object', 'checkpoint.txt')).stdout.trim());
  await expect(visible).toHaveCount(0);
  await writeFile(path, 'different\n');
  await sync.click();
  await expect(visible).toContainText((await git('hash-object', 'local-first.txt')).stdout.trim());
  await visible.getByRole('button', { name: 'Preview text' }).click();
  const preview = coding.locator('[data-overlay-preview]');
  await expect(preview).toHaveText('different');
  await git('add', 'local-first.txt');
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
  await sync.click();
  await expect(visible).toContainText('Gone from the remote working tree');
  await expect(preview).toHaveText('different');
  await openTerminal();
  assert.ok(
    await runInShell(
      'cd "$HOME/Documents/GitHub/Overlay Local" && echo different > local-first.txt && git add local-first.txt && git commit -m received',
      /\[main [a-f0-9]+\] received/
    ),
    await xtermText()
  );
  await win('terminal').locator('.tl .c').dispatchEvent('click');
  await sync.click();
  await expect(visible).toHaveCount(0);
  await expect(preview).toHaveCount(0);
});
