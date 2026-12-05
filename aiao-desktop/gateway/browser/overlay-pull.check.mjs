import assert from 'node:assert/strict';
import { rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { expect } from 'playwright/test';
import { githubUpstream } from './github-upstream.mjs';
import { pairedOverlay } from './paired-overlay.mjs';

test('远端先提交时工作台 Pull 后清理，本地先提交时远端 Pull 后保持清理态', async t => {
  const { root, git, page, launch, win, coding, external, openTerminal, runInShell, xtermText } =
    await pairedOverlay(t);
  const { bare, publish, upstream, paths } = await githubUpstream(t, page, git);
  await writeFile(join(root, 'README.md'), '# Overlay Local\n');
  await git('add', 'README.md');
  await git(
    '-c',
    'user.name=Fixture',
    '-c',
    'user.email=test@example.invalid',
    '-c',
    'commit.gpgsign=false',
    'commit',
    '-m',
    'shared readme'
  );
  await publish();
  const refresh = coding.getByRole('button', { name: 'Refresh remote changes' });
  const github = win('github');
  const sync = github.locator('[data-github-sync-action]');
  const action = name => expect(sync).toHaveAttribute('data-github-sync-action', name);
  await launch('GitHub Desktop');
  await action('fetch');
  await sync.click();
  await action('pull');
  await sync.click();
  await expect(github.locator('[data-github-notice]')).toContainText('Pulled');
  await action('fetch');
  await launch('Remote Coding');
  const accessed = paths.length;
  await writeFile(join(root, 'edit.txt'), 'pending upstream');
  await rm(join(root, 'delete.txt'));
  await refresh.click();
  const edit = coding.locator('[data-overlay-path="edit.txt"]');
  const deleted = coding.locator('[data-overlay-path="delete.txt"]');
  await expect(deleted).toContainText('Deleted');
  await edit.getByRole('button', { name: 'Preview text' }).click();
  const preview = coding.locator('[data-overlay-preview]');
  await expect(preview).toHaveText('pending upstream');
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
    'remote update'
  );
  const unpublished = (await git('rev-parse', 'HEAD')).stdout.trim();
  const beforePush = (await upstream('rev-parse', 'refs/heads/main')).trim();
  assert.notEqual(unpublished, beforePush);
  await refresh.click();
  await expect(coding.getByText(unpublished, { exact: true })).toHaveCount(2);
  await expect(edit).toContainText('Gone from the remote working tree');
  await expect(deleted).toContainText('Gone from the remote working tree');
  await expect(preview).toHaveText('pending upstream');
  assert.equal(paths.length, accessed);
  assert.equal((await upstream('rev-parse', 'refs/heads/main')).trim(), beforePush);
  await publish();
  await launch('GitHub Desktop');
  await sync.click();
  await action('pull');
  await launch('Remote Coding');
  await refresh.click();
  await expect(refresh).toBeEnabled();
  await expect(preview).toHaveText('pending upstream');
  await expect(deleted).toHaveCount(1);
  await launch('GitHub Desktop');
  await sync.click();
  await expect(github.locator('[data-github-notice]')).toContainText('Pulled');
  await action('fetch');
  await launch('Remote Coding');
  await refresh.click();
  await expect(edit).toHaveCount(0);
  await expect(deleted).toHaveCount(0);
  await expect(preview).toHaveCount(0);
  await writeFile(join(root, 'edit.txt'), 'both ends\n');
  await refresh.click();
  await expect(edit).toHaveCount(1);
  const readme = coding.locator('[data-overlay-path="README.md"]');
  await rm(join(root, 'README.md'));
  await refresh.click();
  await expect(readme).toContainText('Deleted');
  const remoteBase = (await git('rev-parse', 'HEAD')).stdout.trim();
  await openTerminal();
  assert.ok(
    await runInShell(
      'cd "$HOME/Documents/GitHub/Overlay Local" && echo "both ends" > edit.txt && rm README.md && git add -A && git commit -m bothends',
      /\[main [a-f0-9]+\] bothends/
    ),
    await xtermText()
  );
  await win('terminal').locator('.tl .c').dispatchEvent('click');
  await refresh.click();
  await expect(edit).toHaveCount(0);
  await launch('GitHub Desktop');
  await expect(readme).toHaveCount(0);
  await action('push');
  await sync.click();
  await expect(github.locator('[data-github-notice]')).toContainText('Pushed');
  await action('fetch');
  const pushed = (await upstream('rev-parse', 'refs/heads/main')).trim();
  assert.notEqual(pushed, remoteBase);
  assert.equal(await upstream('show', `${pushed}:edit.txt`), 'both ends\n');
  assert.equal((await git('rev-parse', 'HEAD')).stdout.trim(), remoteBase);
  assert.match((await git('status', '--porcelain')).stdout, / M edit\.txt/u);
  await launch('Remote Coding');
  await refresh.click();
  await expect(refresh).toBeEnabled();
  await expect(edit).toHaveCount(0);
  await git('pull', '--rebase', '--autostash', bare, 'main');
  assert.equal((await git('rev-parse', 'HEAD')).stdout.trim(), pushed);
  assert.equal((await git('status', '--porcelain')).stdout, '');
  await refresh.click();
  await expect(refresh).toBeEnabled();
  await expect(edit).toHaveCount(0);
  await expect(readme).toHaveCount(0);
  assert.deepEqual(external, []);
});
