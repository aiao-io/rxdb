import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { lstat, mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { startDevGateway } from './gateway.mjs';
import { services } from './services.mjs';

const modelEnv = { ANTHROPIC_API_KEY: 'fixture', AIAO_GATEWAY_PAIRING_CODE: 'fixture-dev-code' };

async function sandbox(t) {
  const directory = await mkdtemp(join(os.tmpdir(), 'adesk-dev-gateway-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  t.mock.method(os, 'homedir', () => directory);
  const { port } = services.gateway;
  services.gateway.port = 0;
  t.after(() => {
    services.gateway.port = port;
  });
  return directory;
}

test('开发网关首次启动时创建 GitHub 默认克隆目录并用作项目根目录', async t => {
  const directory = await sandbox(t);
  const gateway = await startDevGateway(directory, modelEnv);
  t.after(gateway.close);

  const projectsRoot = join(directory, 'Documents', 'GitHub');
  assert.equal(gateway.status.projectsRoot, projectsRoot);
  assert.equal(gateway.status.worktree, undefined);
  assert.ok((await lstat(projectsRoot)).isDirectory());
});

test('开发网关仍支持显式指定单个 GitHub 工作树', async t => {
  const directory = await sandbox(t);
  const worktree = join(directory, 'task');
  execFileSync('git', ['init', '-q', '-b', 'main', worktree]);
  execFileSync('git', ['remote', 'add', 'origin', 'https://github.com/example/task.git'], { cwd: worktree });
  execFileSync(
    'git',
    ['-c', 'user.name=fixture', '-c', 'user.email=fixture@example.com', 'commit', '--allow-empty', '-qm', 'fixture'],
    {
      cwd: worktree
    }
  );

  const gateway = await startDevGateway(directory, { ...modelEnv, AIAO_CODING_WORKTREE: worktree });
  t.after(gateway.close);

  assert.equal(gateway.status.worktree, worktree);
  assert.equal(gateway.status.projectsRoot, undefined);
  await assert.rejects(lstat(join(directory, 'Documents', 'GitHub')), { code: 'ENOENT' });
});
