import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { expect } from 'playwright/test';
import { githubUpstream } from '../github-upstream.mjs';
import { pairedOverlay } from '../paired-overlay.mjs';
import { serveLocalVscode, VSCODE } from './workbench-artifact.mjs';

test('US-214 AC#14：手动 Pull 后才解除编辑器回显并保留无关本地草稿', async t => {
  const { root, git, page, launch, win, coding, external } = await pairedOverlay(t, {
    browserArgs: ['--disable-features=LocalNetworkAccessChecks']
  });
  const wire = [];
  page.on('websocket', socket => {
    socket.on('framereceived', ({ payload }) => {
      if (typeof payload !== 'string') return;
      const frame = JSON.parse(payload);
      if (frame.kind === 'overlay_changes') {
        wire.push({
          baseCommit: frame.identity?.baseCommit,
          paths: frame.rows.map(row => row.path),
          removed: frame.removed
        });
      }
      if (frame.kind === 'overlay_error') wire.push({ error: frame.error });
      if (wire.length > 12) wire.shift();
    });
  });
  await page.route(`${VSCODE}/**`, serveLocalVscode);
  await page.addInitScript(origin => {
    if (location.origin !== origin) return;
    const url = new URL(location.href);
    url.searchParams.set('workbench-verify', '');
    history.replaceState(null, '', url);
  }, VSCODE);
  const { publish, upstream } = await githubUpstream(t, page, git);
  await writeFile(join(root, 'README.md'), '# Overlay Local\n');
  const commit = async message => {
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
      message
    );
    return (await git('rev-parse', 'HEAD')).stdout.trim();
  };
  const base = await commit('shared readme');
  await publish();
  await launch('GitHub Desktop');
  const github = win('github');
  const sync = github.locator('[data-github-sync-action]');
  const action = name => expect(sync).toHaveAttribute('data-github-sync-action', name);
  const history = github.locator('[data-github-tab="history"]');
  const head = github.locator('[data-github-commit-sha]').first();
  await action('fetch');
  await sync.click();
  await action('pull');
  await sync.click();
  await expect(github.locator('[data-github-notice]')).toContainText('Pulled');
  await action('fetch');
  await history.click();
  await expect(head).toHaveAttribute('title', /^[a-f0-9]{40}$/u);
  const localBase = await head.getAttribute('title');

  await launch('Remote Coding');
  await coding.getByRole('checkbox', { name: 'Live updates' }).check();
  await writeFile(join(root, 'edit.txt'), 'incoming commit');
  await rm(join(root, 'delete.txt'));
  const edited = coding.locator('[data-overlay-path="edit.txt"]');
  const deleted = coding.locator('[data-overlay-path="delete.txt"]');
  await expect(edited).toContainText('Modified', { timeout: 20_000 });
  await expect(deleted).toContainText('Deleted');
  await launch('GitHub Desktop');
  await page.getByRole('menuitem', { name: 'Repository', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Open in Aiao Code', exact: true }).click();
  const workbench = win('vscode').frameLocator('iframe');
  const document = workbench.locator('body');
  const injected = () => document.evaluate(() => window.workbench.session.getRemoteWrites()?.paths ?? []);
  const committedProof = () =>
    document.evaluate(() => {
      const { backend, state } = window.workbench.session;
      return backend.readHead(state.projectId, ['delete.txt', 'edit.txt']);
    });
  const localStatus = () =>
    document.evaluate(async () => {
      const { backend, state } = window.workbench.session;
      const { head, entries } = await backend.status(state.projectId);
      return { head, paths: entries.map(({ path }) => path).sort() };
    });
  const tree = path => workbench.locator(`[data-tree-path="${path}"]`);
  const editor = text => workbench.locator('.cm-content').filter({ hasText: text });
  await expect(tree('edit.txt')).toBeVisible({ timeout: 60_000 });
  await tree('edit.txt').click();
  await expect(editor(/^incoming commit$/u)).toBeVisible({ timeout: 30_000 });
  await expect(tree('delete.txt')).toHaveCount(0);
  await expect.poll(injected).toEqual(['delete.txt', 'edit.txt']);
  await tree('README.md').click();
  const draft = editor(/^# Overlay Local$/u);
  await expect(draft).toBeVisible();
  await draft.press('ControlOrMeta+a');
  await page.keyboard.type('local unsaved notes');
  await expect(workbench.getByRole('tab', { name: 'README.md •' })).toBeVisible();

  const submitted = await commit('upstream modification and deletion');
  await launch('Remote Coding');
  try {
    await expect(coding.getByText(submitted, { exact: true })).toHaveCount(2, { timeout: 20_000 });
  } catch (error) {
    const current = (await git('rev-parse', 'HEAD')).stdout.trim();
    console.log('Remote HEAD checkpoint:', JSON.stringify({ submitted, current, wire }));
    console.log('Remote Coding state:', await coding.ariaSnapshot());
    throw error;
  }
  await expect(edited).toContainText('After the commit is pushed, use Fetch origin and Pull in GitHub Desktop.');
  await expect(deleted).toContainText('Gone from the remote working tree');
  assert.equal((await upstream('rev-parse', 'refs/heads/main')).trim(), base);
  await expect(tree('edit.txt')).toHaveCount(1);
  await expect(tree('delete.txt')).toHaveCount(0);

  await publish();
  assert.equal((await upstream('rev-parse', 'refs/heads/main')).trim(), submitted);
  await launch('GitHub Desktop');
  await sync.click();
  await action('pull');
  await expect.poll(localStatus).toEqual({ head: localBase, paths: ['delete.txt', 'edit.txt'] });
  await expect(edited).toHaveCount(1);
  await expect(deleted).toHaveCount(1);
  const retainedAfterFetch = ['delete.txt', 'edit.txt'];
  await expect.poll(injected).toEqual(retainedAfterFetch);
  console.log('Fetch checkpoint:', JSON.stringify({ head: localBase, paths: retainedAfterFetch }));

  await sync.click();
  await expect(github.locator('[data-github-notice]')).toContainText('Pulled');
  await action('fetch');
  const changes = github.locator('[data-github-tab="changes"]');
  await changes.click();
  await expect(github.locator('[data-github-no-changes]')).toBeVisible();
  await expect.poll(async () => (await localStatus()).head).not.toBe(localBase);
  const localAfter = await localStatus();
  assert.match(localAfter.head, /^[a-f0-9]{40}$/u);
  assert.deepEqual(localAfter.paths, []);
  const proof = await committedProof();
  assert.equal(proof.head, localAfter.head);
  assert.deepEqual(proof.blobs, {
    'delete.txt': null,
    'edit.txt': createHash('sha256').update('incoming commit').digest('hex')
  });
  console.log('Pull HEAD checkpoint:', JSON.stringify({ localBase, head: localAfter.head, upstreamHead: submitted }));
  await launch('Remote Coding');
  await expect(edited).toHaveCount(0, { timeout: 20_000 });
  await expect(deleted).toHaveCount(0);
  console.log('Desktop overlay rows cleared after Pull.');
  await page.locator('#dock .di[data-app="vscode"]').click();
  await expect(workbench.getByRole('tab', { name: 'README.md •' })).toBeVisible();
  await expect(editor(/^local unsaved notes$/u)).toBeVisible();
  await tree('edit.txt').click();
  await expect(editor(/^incoming commit$/u)).toBeVisible();
  await expect(tree('delete.txt')).toHaveCount(0);
  assert.deepEqual(external, []);
  console.log('Editor kept the unrelated unsaved draft and displayed the committed edit and deletion.');
  try {
    await expect.poll(injected).toEqual([]);
  } catch (error) {
    const problems = await workbench.locator('[data-log="problems"] .wb-panel-content').allTextContents();
    console.log('Workbench problems:', problems);
    console.log(
      'Workbench HEAD checkpoint:',
      await document.evaluate(async () => {
        const session = window.workbench.session;
        const { backend, state } = session;
        const paths = session.getRemoteWrites()?.paths ?? [];
        const proof = await backend.readHead?.(state.projectId, paths).catch(cause => ({ error: String(cause) }));
        return { revision: state.revision, paths, proof };
      })
    );
    throw error;
  }
  console.log('Editor overlay ownership is empty after Pull.');
});
