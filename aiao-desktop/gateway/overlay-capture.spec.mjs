import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { overlayCapture } from './overlay-capture.mjs';
import { overlayFeed } from './overlay-feed.mjs';
import { worktreeGit } from './overlay-repository.mjs';

const run = promisify(execFile);
async function fixture(t) {
  const parent = await mkdtemp(join(tmpdir(), 'adesk-capture-'));
  t.after(() => rm(parent, { recursive: true, force: true }));
  const root = join(parent, 'repo');
  await mkdir(root);
  const git = async (...args) =>
    (
      await run(
        'git',
        ['-c', 'user.name=Fixture', '-c', 'user.email=a@example.invalid', '-c', 'commit.gpgsign=false', ...args],
        { cwd: root }
      )
    ).stdout.trim();
  const write = (path, bytes) => writeFile(join(root, path), bytes);
  await git('init', '-b', 'main');
  await git('remote', 'add', 'origin', 'git@github.com:example/fixture.git');
  await write('edit.txt', 'original');
  await write('delete.txt', 'gone');
  await write('.gitignore', '*.tmp\n');
  await git('add', '.');
  await git('commit', '-m', 'base');
  return { parent, root, git, write, capture: overlayCapture(root) };
}

test('快照基于 HEAD 和工作树字节收敛，每个路径保留一个版本，提交后移除', async t => {
  const { git, root, write, capture } = await fixture(t);
  await write('edit.txt', 'staged');
  await git('add', 'edit.txt');
  await write('edit.txt', 'actual');
  await rm(join(root, 'delete.txt'));
  await write('new.bin', Buffer.from([0, 255]));
  const { identity, rows } = await capture.snapshot();
  assert.equal(identity.baseCommit, await git('rev-parse', 'HEAD'));
  assert.deepEqual(
    rows.map(row => [row.path, row.change]),
    [
      ['delete.txt', 'deleted'],
      ['edit.txt', 'modified'],
      ['new.bin', 'added']
    ]
  );
  const edited = rows[1];
  assert.equal(edited.oid, await git('hash-object', '--no-filters', 'edit.txt'));
  assert.equal(edited.baseCommit, identity.baseCommit);
  assert.ok(Number.isFinite(edited.capturedAt));
  assert.deepEqual((await capture.snapshot()).rows, rows);
  assert.deepEqual(await capture.content(rows[2].path, rows[2].version), Buffer.from([0, 255]));
  await write('edit.txt', 'newer');
  assert.equal(await capture.content(edited.path, edited.version), null);
  const current = (await capture.snapshot()).rows.filter(row => row.path === edited.path);
  assert.equal(current.length, 1);
  assert.notEqual(current[0].version, edited.version);
  await git('add', '-A');
  await git('commit', '-m', 'done');
  assert.deepEqual((await capture.snapshot()).rows, []);
  assert.equal(await capture.content(edited.path, current[0].version), null);
});

test('轮询读取 Git 状态时远端恰好提交，不发布混合快照，重新读取后使用新 HEAD', async t => {
  const { git, root, write } = await fixture(t);
  const initialHead = await git('rev-parse', 'HEAD');
  await write('edit.txt', 'about to commit');
  const readGit = worktreeGit(root);
  let statusReads = 0;
  const capture = overlayCapture(root, async (...args) => {
    const status = await readGit(...args);
    if (++statusReads === 2) await git('commit', '-am', 'commit during overlay scan');
    return status;
  });
  const channel = overlayFeed(capture.snapshot);
  const first = await channel.pull({ origin: 'https://github.com/example/fixture', branch: 'main' });
  assert.equal(first.identity.baseCommit, initialHead);
  assert.deepEqual(
    first.rows.map(row => row.path),
    ['edit.txt']
  );
  assert.equal(channel.ack(first.cursor), true);
  const next = await channel.pull(first.identity, first.cursor);
  const submitted = await git('rev-parse', 'HEAD');
  assert.notEqual(submitted, initialHead);
  assert.equal(next.identity.baseCommit, submitted);
  assert.deepEqual(next.rows, []);
  assert.deepEqual(next.removed, ['edit.txt']);
  assert.equal(statusReads, 3);
});

test('忽略文件、敏感路径、越界链接与链接下的原有文件均不提供载荷', async t => {
  const { root, parent, write, git, capture } = await fixture(t);
  await mkdir(join(root, 'src'));
  await write('src/file.txt', 'base');
  await git('add', 'src/file.txt');
  await git('commit', '-m', 'dir');
  await rm(join(root, 'src'), { recursive: true });
  await writeFile(join(parent, 'file.txt'), 'outside');
  await symlink(parent, join(root, 'src'));
  await symlink(join(parent, 'file.txt'), join(root, 'link.txt'));
  await mkdir(join(root, 'secrets'));
  await write('secrets/code.js', 'sensitive');
  await write('ignored.tmp', 'ignored');
  await write('.env', 'private');
  await write('allowed.txt', 'ok');
  assert.deepEqual(
    (await capture.snapshot()).rows.map(row => row.path),
    ['allowed.txt']
  );
  assert.equal(await capture.content('../file.txt', 'unknown'), null);
});

test('按版本读取字节区间，超出范围的请求不返回内容', async t => {
  const { write, capture } = await fixture(t);
  const expected = Buffer.alloc(140000, 107);
  await write('archive.bin', expected);
  const {
    rows: [row]
  } = await capture.snapshot();
  assert.deepEqual(await capture.content(row.path, row.version, 65534, 10), expected.subarray(65534, 65544));
  assert.deepEqual(await capture.content(row.path, row.version, 139998, 9), expected.subarray(-2));
  for (const offset of [-1, expected.length, expected.length + 1, 0.5]) {
    assert.equal(await capture.content(row.path, row.version, offset, 2), null);
  }
  assert.equal(await capture.content(row.path, row.version, 0, 65537), null);
});

test('零字节文件的首段可读，文件末尾以外的区间无效', async t => {
  const { write, capture } = await fixture(t);
  await write('empty.txt', '');
  const {
    rows: [row]
  } = await capture.snapshot();
  assert.deepEqual(await capture.content(row.path, row.version, 0, 1), Buffer.alloc(0));
  assert.equal(await capture.content(row.path, row.version, 1, 1), null);
});

test('已授权通道依据绑定仓库发送增量，载荷只能按已发出的路径与版本读取', async t => {
  const { write, git, capture } = await fixture(t);
  await write('note.txt', 'remote');
  const identity = (await capture.snapshot()).identity;
  const { turnChannel } = await import('./turn-channel.mjs');
  const events = [];
  const channel = turnChannel({ capture }, event => events.push(event));
  async function send(frame) {
    await channel.command(frame);
    return events.pop();
  }
  const pull = { kind: 'overlay_pull', repository: identity };
  const first = await send(pull);
  assert.equal(first.kind, 'overlay_changes');
  const row = first.rows[0];
  const read = { kind: 'overlay_read', path: row.path, version: row.version, offset: 0, length: 256 };
  assert.equal((await send(read)).data, Buffer.from('remote').toString('base64'));
  assert.equal((await send({ kind: 'overlay_ack', cursor: first.cursor })).accepted, true);
  await write('note.txt', 'updated');
  assert.equal((await send(read)).error, 'stale_version');
  const delta = await send({ ...pull, cursor: first.cursor });
  assert.equal(delta.full, false);
  assert.notEqual(delta.rows[0].version, row.version);
  await git('switch', '-c', 'other');
  assert.equal((await send(pull)).error, 'repository_mismatch');
  assert.equal((await send({ ...read, version: delta.rows[0].version })).error, 'stale_version');
});
