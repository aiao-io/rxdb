import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { workspaceFile } from './workspace-file.mjs';

async function fixture(t) {
  const cwd = await mkdtemp(join(tmpdir(), 'adesk-create-'));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  return cwd;
}

const input = { name: 'notes.txt', content: 'first draft' };
const approve = async proposed => ({ action: 'allow', ...proposed });

test('创建仅接受本次确认的文件名与内容，授权只可使用一次', async t => {
  const cwd = await fixture(t);
  const file = workspaceFile(cwd, new AbortController().signal);
  await assert.rejects(file.create(input), /approval/i);
  assert.equal((await file.authorize(input, approve)).behavior, 'allow');
  await assert.rejects(file.create({ ...input, content: 'changed' }), /approval/i);
  await file.create(input);
  assert.equal(await readFile(join(cwd, 'workspace', input.name), 'utf8'), input.content);
  await assert.rejects(file.create(input), /approval/i);
  await file.authorize(input, approve);
  await assert.rejects(file.create(input), /exist/i);
});

test('越界、凭据和无效参数在请求确认前即被网关拒绝', async t => {
  const file = workspaceFile(await fixture(t), new AbortController().signal);
  for (const name of [
    '../notes.txt',
    '/tmp/file',
    '.ssh',
    '.aws',
    '.env',
    'credentials.json',
    'id_ed25519',
    'key.pem',
    'a/b',
    'C:\\file',
    'NUL.txt',
    'a.txt:stream',
    'a.',
    ''
  ]) {
    const result = await file.authorize({ ...input, name }, () => assert.fail('unexpected prompt'));
    assert.equal(result.behavior, 'deny', name);
    assert.match(result.message, /workspace/i);
  }
  assert.equal((await file.authorize({ ...input, content: 'x'.repeat(8193) }, approve)).behavior, 'deny');
});

test('已有文件、符号链接和取消均不产生写入', async t => {
  const cwd = await fixture(t);
  const target = join(cwd, 'original');
  await writeFile(target, 'original');
  const root = join(cwd, 'workspace');
  await mkdir(root, { mode: 0o700 });
  await symlink(target, join(root, input.name));
  const turn = new AbortController();
  const file = workspaceFile(cwd, turn.signal);
  assert.equal((await file.authorize(input, async () => false)).behavior, 'deny');
  await file.authorize(input, approve);
  await assert.rejects(file.create(input));
  assert.equal(await readFile(target, 'utf8'), 'original');
  await rm(root, { recursive: true });
  await symlink(cwd, root, 'dir');
  await file.authorize(input, approve);
  await assert.rejects(file.create(input));
  await assert.rejects(readFile(join(cwd, input.name)), { code: 'ENOENT' });
  await file.authorize(input, approve);
  turn.abort();
  await assert.rejects(file.create(input));
});

test('修改后的参数重新通过目录策略，拒绝理由传回调用方', async t => {
  const cwd = await fixture(t);
  const file = workspaceFile(cwd, new AbortController().signal);
  const decide = response => file.authorize(input, async () => response);
  const changed = { ...input, name: 'review.txt', content: 'approved text' };
  assert.deepEqual(await decide({ action: 'allow', ...changed }), { behavior: 'allow', updatedInput: changed });
  await assert.rejects(file.create(input));
  await file.create(changed);
  assert.equal(await readFile(join(cwd, 'workspace', changed.name), 'utf8'), changed.content);
  assert.equal((await decide({ action: 'allow', ...input, name: '../other' })).behavior, 'deny');
  assert.deepEqual(await decide({ action: 'deny', reason: 'Wrong project' }), {
    behavior: 'deny',
    message: 'Wrong project'
  });
});

test('记住的权限限定同一对话和文件名，仍遵守独占创建和敏感路径限制', async t => {
  const cwd = await fixture(t);
  const rules = new Set();
  const first = workspaceFile(cwd, new AbortController().signal, rules);
  await first.authorize(input, async proposed => ({ ...(await approve(proposed)), remember: true }));
  await first.create(input);
  const resumed = workspaceFile(cwd, new AbortController().signal, rules);
  const unexpected = () => assert.fail('unexpected confirmation');
  assert.equal((await resumed.authorize(input, unexpected)).behavior, 'allow');
  await assert.rejects(resumed.create(input), { code: 'EEXIST' });
  assert.equal((await resumed.authorize({ ...input, name: '../notes.txt' }, unexpected)).behavior, 'deny');
  assert.equal((await resumed.authorize({ ...input, name: 'other.txt' }, async () => null)).behavior, 'deny');
  const separate = workspaceFile(cwd, new AbortController().signal);
  assert.equal((await separate.authorize(input, async () => null)).behavior, 'deny');
});

test('已有工作目录必须为操作者私有', { skip: !process.getuid }, async t => {
  const cwd = await fixture(t);
  const root = join(cwd, 'workspace');
  await mkdir(root);
  const { chmod } = await import('node:fs/promises');
  await chmod(root, 0o777);
  const file = workspaceFile(cwd, new AbortController().signal);
  await file.authorize(input, approve);
  await assert.rejects(file.create(input), /workspace directory/i);
  await assert.rejects(readFile(join(root, input.name)), { code: 'ENOENT' });
});
