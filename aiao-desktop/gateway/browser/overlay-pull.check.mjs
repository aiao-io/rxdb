import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { expect } from 'playwright/test';
import { pairedOverlay } from './paired-overlay.mjs';

const run = promisify(execFile);

async function readObject(command, path) {
  if (path === '') return { owner: { login: 'example' }, default_branch: 'main', private: false };
  if (path === '/branches/main')
    return { name: 'main', commit: { sha: (await command('rev-parse', 'refs/heads/main')).trim() } };
  const match = /^\/(commits|git\/trees|git\/blobs)\/([a-f0-9]{40})$/u.exec(path);
  assert.ok(match, `Unexpected fixture path ${path}`);
  const [, kind, sha] = match;
  if (kind === 'commits') {
    const [tree, parents, message] = (await command('show', '-s', '--format=%T%n%P%n%s', sha)).trimEnd().split('\n');
    return {
      sha,
      commit: { tree: { sha: tree }, message },
      parents: parents
        .split(' ')
        .filter(Boolean)
        .map(sha => ({ sha }))
    };
  }
  if (kind === 'git/blobs')
    return { sha, encoding: 'base64', content: (await command('cat-file', 'blob', sha)).toString('base64') };
  const entries = (await command('ls-tree', '-r', '-z', sha)).split('\0').filter(Boolean);
  return {
    sha,
    truncated: false,
    tree: entries.map(entry => {
      const separator = entry.indexOf('\t');
      const [mode, type, sha] = entry.slice(0, separator).split(' ');
      return { mode, type, sha, path: entry.slice(separator + 1) };
    })
  };
}

async function storeObject(directory, method, path, body) {
  async function write(args, input) {
    const command = run('git', [
      '--git-dir',
      directory,
      '-c',
      'user.name=Desktop fixture',
      '-c',
      'user.email=test@example.invalid',
      ...args
    ]);
    command.child.stdin.end(input);
    return (await command).stdout.trim();
  }
  const oid = value => assert.match(value, /^[a-f0-9]{40}$/u);
  if (method === 'POST' && path === '/git/trees') {
    oid(body.base_tree);
    const base = await write(['ls-tree', body.base_tree]);
    const entries = new Map(
      base
        .split('\n')
        .filter(Boolean)
        .map(line => [line.split('\t')[1], line])
    );
    for (const item of body.tree) {
      assert.match(item.path, /^[a-zA-Z0-9_.-]+$/u);
      if (item.sha === null) {
        entries.delete(item.path);
        continue;
      }
      assert.equal(item.mode, '100644');
      assert.equal(typeof item.content, 'string');
      const blob = await write(['hash-object', '-w', '--stdin'], item.content);
      entries.set(item.path, `100644 blob ${blob}\t${item.path}`);
    }
    return { sha: await write(['mktree'], [...entries.values()].join('\n') + '\n') };
  }
  if (method === 'POST' && path === '/git/commits') {
    oid(body.tree);
    assert.equal(body.parents.length, 1);
    oid(body.parents[0]);
    return { sha: await write(['commit-tree', body.tree, '-p', body.parents[0]], body.message) };
  }
  assert.equal(method, 'PATCH');
  assert.equal(path, '/git/refs/heads/main');
  oid(body.sha);
  const parent = await write(['rev-parse', `${body.sha}^`]);
  await write(['update-ref', 'refs/heads/main', body.sha, parent]);
  return { ref: 'refs/heads/main', object: { sha: body.sha } };
}

test('远端先提交时工作台 Pull 后清理，本地先提交时远端 Pull 后保持清理态', async t => {
  const { root, git, page, launch, win, coding, external, openTerminal, runInShell, xtermText } =
    await pairedOverlay(t);
  const bare = await mkdtemp(join(tmpdir(), 'adesk-upstream-'));
  t.after(() => rm(bare, { recursive: true, force: true }));
  await run('git', ['init', '--bare', '-b', 'main', bare]);
  const upstream = async (...args) => (await run('git', ['--git-dir', bare, ...args])).stdout;
  const publish = () => git('push', bare, 'HEAD:refs/heads/main');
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
  const paths = [];
  await page.route('https://api.github.com/repos/example/notebook**', async route => {
    const request = route.request();
    const headers = {
      'Access-Control-Allow-Origin': new URL(page.url()).origin,
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'accept, authorization, x-github-api-version, content-type'
    };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const path = new URL(request.url()).pathname.slice('/repos/example/notebook'.length);
    paths.push(path);
    if (request.method() !== 'GET') {
      const json = await storeObject(bare, request.method(), path, request.postDataJSON());
      return route.fulfill({ headers, json });
    }
    const json = await readObject(async (...args) => {
      const { stdout } = await run('git', ['--git-dir', bare, ...args], {
        encoding: args[0] === 'cat-file' ? 'buffer' : 'utf8'
      });
      return stdout;
    }, path);
    await route.fulfill({ headers, json });
  });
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
