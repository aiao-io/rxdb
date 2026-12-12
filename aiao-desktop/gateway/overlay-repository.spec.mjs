import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { readOverlayRepository } from './overlay-repository.mjs';

const run = promisify(execFile);

test('GitHub 工作树按规范化 origin 与实际检出分支标识，改用 SSH 后仍是同一仓库', async t => {
  const root = await mkdtemp(join(tmpdir(), 'adesk-overlay-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const git = (...args) =>
    run('git', ['-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid', ...args], { cwd: root });
  await git('init', '-b', 'main');
  await git('remote', 'add', 'origin', 'https://github.com/Example/Notebook.git');
  await git('-c', 'commit.gpgsign=false', 'commit', '--allow-empty', '-m', 'base');
  const { stdout: head } = await git('rev-parse', 'HEAD');
  const main = { origin: 'https://github.com/example/notebook', branch: 'main', baseCommit: head.trim() };
  assert.deepEqual(await readOverlayRepository(root), main);
  for (const url of ['git@github.com:Example/Notebook.git', 'ssh://git@github.com/example/notebook.git']) {
    await git('remote', 'set-url', 'origin', url);
    assert.deepEqual(await readOverlayRepository(root), main);
  }
  await git('switch', '-c', 'Feature/One');
  assert.deepEqual(await readOverlayRepository(root), { ...main, branch: 'Feature/One' });
  await git('switch', '--detach');
  assert.equal(await readOverlayRepository(root), null);
});

test('工作树缺少匹配身份时不暴露原始地址', async t => {
  const root = await mkdtemp(join(tmpdir(), 'adesk-overlay-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const git = (...args) => run('git', args, { cwd: root });
  await git('init', '-b', 'main');
  assert.equal(await readOverlayRepository(root), null);
  await git('remote', 'add', 'origin', 'https://github.com/example/notebook');
  assert.equal(await readOverlayRepository(root), null);
  await git(
    '-c',
    'user.name=Fixture',
    '-c',
    'user.email=test@example.invalid',
    '-c',
    'commit.gpgsign=false',
    'commit',
    '--allow-empty',
    '-m',
    'base'
  );
  for (const url of [
    'https://example.invalid/a/b',
    'https://fixture@github.com/a/b',
    'https://github.com/a/b?value=fixture'
  ]) {
    await git('remote', 'set-url', 'origin', url);
    assert.equal(await readOverlayRepository(root), null);
  }
});

test('操作者指定的空工作目录在实际克隆后可查询仓库身份', async t => {
  const root = await mkdtemp(join(tmpdir(), 'adesk-overlay-clone-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const source = join(root, 'source');
  const checkout = join(root, 'checkout');
  const origin = 'https://github.com/example/notebook';
  await mkdir(checkout);
  await run('git', ['init', '-b', 'main', source]);
  await run('git', [
    '-C',
    source,
    '-c',
    'user.name=Fixture',
    '-c',
    'user.email=test@example.invalid',
    '-c',
    'commit.gpgsign=false',
    'commit',
    '--allow-empty',
    '-m',
    'base'
  ]);
  const { stdout } = await run('git', ['-C', source, 'rev-parse', 'HEAD']);

  assert.equal(await readOverlayRepository(checkout), null);
  await run('git', ['clone', '-b', 'main', source, checkout]);
  await run('git', ['-C', checkout, 'remote', 'set-url', 'origin', origin]);
  assert.deepEqual(await readOverlayRepository(checkout), { origin, branch: 'main', baseCommit: stdout.trim() });
});
