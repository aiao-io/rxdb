import assert from 'node:assert/strict';
import { link, mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { checkWorkspaceScript } from './workspace-check.mjs';

async function fixture(t) {
  const cwd = await mkdtemp(join(tmpdir(), 'adesk-check-'));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const directory = join(cwd, 'workspace');
  await mkdir(directory, { mode: 0o700 });
  return { cwd, directory };
}

test('经许可的语法检查返回真实解析器结果且不执行文件', async t => {
  const { cwd, directory } = await fixture(t);
  const path = join(directory, 'test.js');
  await writeFile(path, 'throw Error("must never execute")');
  const signal = new AbortController().signal;
  assert.match(await checkWorkspaceScript(cwd, 'test.js', signal), /syntax OK/u);
  await writeFile(path, 'const = ;');
  await assert.rejects(checkWorkspaceScript(cwd, 'test.js', signal), /SyntaxError/u);
});

test('检查命令只读取目录内的普通脚本，链接、上级路径和已取消请求均被拒绝', async t => {
  const { cwd, directory } = await fixture(t);
  const outside = join(cwd, 'outside.js');
  await writeFile(outside, 'const a = 1');
  await symlink(outside, join(directory, 'sym.js'));
  await link(outside, join(directory, 'hard.js'));
  const signal = new AbortController().signal;
  for (const name of ['sym.js', 'hard.js', '../outside.js', 'credentials.js', 'other.txt']) {
    await assert.rejects(checkWorkspaceScript(cwd, name, signal));
  }
  await assert.rejects(checkWorkspaceScript(cwd, 'file.js', AbortSignal.abort()), { name: 'AbortError' });
});
