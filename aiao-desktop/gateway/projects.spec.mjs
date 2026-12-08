import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { on, once } from 'node:events';
import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { test } from 'node:test';
import WebSocket from 'ws';
import { operatorGateway } from './operator.mjs';
import { projectCatalog } from './projects.mjs';
import { modelFixture, textReply } from './test-support/model-fixture.mjs';

const origin = 'http://127.0.0.1:4411';

function git(root, ...args) {
  return execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' });
}

async function repository(root, name) {
  const directory = join(root, name);
  await mkdir(directory, { recursive: true });
  git(directory, 'init', '-q', '-b', 'main');
  await writeFile(join(directory, `${name.split('/').at(-1)}.txt`), name);
  git(directory, 'add', '.');
  git(directory, '-c', 'user.email=fixture@example.com', '-c', 'user.name=fixture', 'commit', '-qm', 'fixture');
  return directory;
}

test('根目录本身就是现有仓库时，使用仓库文件夹名而非点号', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'adesk-root-project-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const path = await repository(directory, 'existing-project');
  const catalog = await projectCatalog(path);
  const [project] = await catalog.list();
  assert.equal(project.name, basename(path));
  assert.equal(await catalog.resolve(project.id), await realpath(path));
});

test('网关按项目限制工作树和历史，支持多层目录及没有远端的仓库', { timeout: 20_000 }, async t => {
  const model = await modelFixture(t, textReply);
  const directory = await mkdtemp(join(tmpdir(), 'adesk-projects-'));
  const root = join(directory, 'projects');
  const outside = await repository(directory, 'outside');
  t.after(() => rm(directory, { recursive: true, force: true }));
  const first = await repository(root, 'alpha');
  await repository(root, 'team/beta');
  await mkdir(join(root, 'fake', '.git'), { recursive: true });
  git(first, 'worktree', 'add', '-qb', 'linked', join(root, 'linked'));
  await symlink(outside, join(root, 'external'), 'junction');
  const gateway = await operatorGateway(origin, 'fixture', {
    projectsRoot: root,
    historyRoot: join(directory, 'history'),
    efforts: ['high'],
    baseUrl: model.env.ANTHROPIC_BASE_URL
  });
  t.after(() => gateway.close());
  const response = await fetch(gateway.url + '/pair', {
    method: 'POST',
    headers: { origin, Authorization: `Bearer ${gateway.issue()}` }
  });
  const { token } = await response.json();
  const socket = new WebSocket(gateway.url.replace(/^http/u, 'ws') + '/chat', { origin });
  t.after(() => socket.terminate());
  const events = on(socket, 'message', { signal: AbortSignal.timeout(12_000) });
  await once(socket, 'open');
  const read = async () => {
    const { value } = await events.next();
    return JSON.parse(value[0]);
  };
  const call = frame => {
    socket.send(JSON.stringify(frame));
    return read();
  };
  assert.equal((await call({ kind: 'auth', token })).projectSelection, true);
  assert.equal((await call({ kind: 'prompt', text: 'test' })).reason, 'project_required');
  const { rows } = await call({ kind: 'projects' });
  assert.deepEqual(
    rows.map(row => row.name),
    ['alpha', 'linked', 'team/beta']
  );
  const [alpha, linked, beta] = rows;
  assert.equal(JSON.stringify(rows).includes(root), false);
  assert.equal((await call({ kind: 'project_select', id: '../outside' })).error, 'unavailable');
  const requestId = '8e64fc41-beba-4fb2-a9d5-c8d43b1438db';
  const select = async row => call({ kind: 'project_select', id: row.id });
  for (const [row, name] of [
    [alpha, 'alpha.txt'],
    [linked, 'alpha.txt'],
    [beta, 'beta.txt']
  ]) {
    const selected = await select(row);
    assert.equal(selected.id, row.id);
    assert.equal(selected.worktreeFiles, true);
    assert.equal(selected.overlaySync, undefined);
    assert.equal(selected.worktreePath, undefined);
    assert.deepEqual(selected.settings, {
      models: [],
      efforts: ['high'],
      model: null,
      effort: null,
      modelCatalog: 'idle'
    });
    const files = await call({ kind: 'worktree_files', requestId, project: row.id });
    assert.deepEqual(files.data.paths, [name]);
  }
  await select(alpha);
  assert.equal((await call({ kind: 'prompt', text: 'alpha only', project: alpha.id })).kind, 'started');
  let completed;
  do {
    completed = await read();
    assert.notEqual(completed.kind, 'failed');
  } while (completed.kind !== 'complete');
  assert.ok((await call({ kind: 'sessions', project: alpha.id })).rows.some(row => row.id === completed.sessionId));
  await select(beta);
  assert.deepEqual((await call({ kind: 'sessions', project: beta.id })).rows, []);
  assert.equal(
    (await call({ kind: 'prompt', text: 'continue alpha', project: beta.id, resume: completed.sessionId })).reason,
    'unknown_session'
  );
  assert.equal((await call({ kind: 'worktree_files', requestId, project: alpha.id })).reason, 'project_required');
  await rm(first, { recursive: true });
  await symlink(outside, first, 'junction');
  assert.equal((await select(alpha)).error, 'unavailable');
  assert.deepEqual((await call({ kind: 'worktree_files', requestId, project: beta.id })).data.paths, ['beta.txt']);
});
