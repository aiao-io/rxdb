import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, symlink, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { codingWorktree } from './coding-worktree.mjs';
import { modelFixture, textReply, toolReply } from './test-support/model-fixture.mjs';
import { runTextTurn } from './text-turn.mjs';

async function repository(t) {
  const root = await mkdtemp(join(tmpdir(), 'cladue-repo-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  git('init', '-q', '-b', 'task');
  git('remote', 'add', 'origin', 'https://github.com/example/cladue-fixture.git');
  await mkdir(join(root, 'src'));
  await writeFile(join(root, 'src/app.js'), 'export const answer = 41;\n');
  await writeFile(join(root, '.env'), 'fixture only\n');
  await writeFile(join(root, '.gitignore'), 'ignored.js\n');
  git('add', '.');
  git(
    '-c',
    'user.name=Fixture',
    '-c',
    'user.email=fixture@example.invalid',
    '-c',
    'commit.gpgsign=false',
    'commit',
    '-qm',
    'Initial'
  );
  return { root, git };
}

test('a real Claude SDK turn reads a task file and applies the approved edit to Git', async t => {
  const { root, git } = await repository(t);
  const worktree = await codingWorktree(root);
  let step = 0;
  const fixture = await modelFixture(t, (body, res) => {
    if (step++ === 0) return toolReply(body, res, 'mcp__workspace__read_file', { name: 'src/app.js' }, 'toolu_read');
    if (step === 2) {
      const content = JSON.stringify(body.messages);
      assert.match(content, /export const answer = 41/);
      const version = content.match(/[a-f0-9]{64}/u)?.[0];
      return toolReply(
        body,
        res,
        'mcp__workspace__write_file',
        { name: 'src/app.js', version, content: 'export const answer = 42;\n' },
        'toolu_write'
      );
    }
    return textReply(body, res);
  });
  const approvals = [];
  const events = await Array.fromAsync(
    runTextTurn({
      ...fixture,
      worktree,
      controller: new AbortController(),
      prompt: 'Fix the answer in src/app.js.',
      ask: async (_questions, _signal, file) => {
        approvals.push(file);
        return { action: 'allow', name: file.name, content: file.content };
      }
    })
  );
  assert.deepEqual(approvals, [
    {
      name: 'src/app.js',
      content: 'export const answer = 42;\n',
      previous: 'export const answer = 41;\n',
      operation: 'worktree'
    }
  ]);
  assert.deepEqual(
    events.filter(event => event.kind === 'tool_result').map(event => event.failed),
    [false, false]
  );
  assert.equal(events.at(-1).kind, 'complete');
  assert.match(git('diff', '--', 'src/app.js'), /^\+export const answer = 42;/mu);
});

test('the selected worktree rejects secrets, ignored files, links, stale edits and branch switching', async t => {
  const { root, git } = await repository(t);
  const worktree = await codingWorktree(root);
  const signal = new AbortController().signal;
  await symlink(join(root, '.env'), join(root, 'src/alias.js'));
  assert.deepEqual(await worktree.list(signal), ['src/app.js']);
  for (const name of ['../src/app.js', '.env', 'src/alias.js', '.git/config']) {
    await assert.rejects(worktree.read(name, signal));
  }
  await writeFile(join(root, 'ignored.js'), 'ignored');
  await assert.rejects(worktree.read('ignored.js', signal));
  await assert.rejects(worktree.write({ name: 'ignored.js', content: 'ignored', version: null }, signal));
  const { version } = await worktree.read('src/app.js', signal);
  assert.equal(await worktree.review('src/app.js', version, signal), 'export const answer = 41;\n');
  assert.equal(await worktree.review('src/new.js', null, signal), null);
  await writeFile(join(root, 'src/app.js'), 'local edit\n');
  await assert.rejects(worktree.review('src/app.js', version, signal));
  await assert.rejects(worktree.review('src/app.js', null, signal));
  await assert.rejects(worktree.write({ name: 'src/app.js', version, content: 'model edit\n' }, signal));
  assert.equal(await readFile(join(root, 'src/app.js'), 'utf8'), 'local edit\n');
  await worktree.write({ name: 'src/new.js', version: null, content: 'export {};\n' }, signal);
  assert.equal(await readFile(join(root, 'src/new.js'), 'utf8'), 'export {};\n');
  git('switch', '-qc', 'another-task');
  await assert.rejects(worktree.read('src/app.js', signal));
  await assert.rejects(worktree.write({ name: 'src/newer.js', content: '', version: null }, signal));
});

test('review lists the current changes without overlay and compares them to the selected branch HEAD', async t => {
  const { root, git } = await repository(t);
  await writeFile(join(root, 'deleted.txt'), 'before\n\n');
  git('add', 'deleted.txt');
  git(
    '-c',
    'user.name=Fixture',
    '-c',
    'user.email=fixture@example.invalid',
    '-c',
    'commit.gpgsign=false',
    'commit',
    '-qm',
    'Add fixture'
  );
  const worktree = await codingWorktree(root);
  const selected = await worktree.identity();
  assert.deepEqual(await worktree.changes(), { head: selected.baseCommit, files: [], hasMore: false });
  await writeFile(join(root, 'src/app.js'), 'export const answer = 42;\n');
  await writeFile(join(root, 'added.txt'), 'added\n');
  await writeFile(join(root, 'binary.txt'), Buffer.from([1, 0, 1]));
  await unlink(join(root, 'deleted.txt'));
  await writeFile(join(root, '.env'), 'do not include');
  await writeFile(join(root, 'ignored.js'), 'ignored');
  await symlink(join(root, '.env'), join(root, 'src/alias.js'));
  const snapshot = await worktree.changes();
  assert.deepEqual(snapshot, {
    head: selected.baseCommit,
    files: [
      { path: 'added.txt', kind: 'added' },
      { path: 'binary.txt', kind: 'added' },
      { path: 'deleted.txt', kind: 'deleted' },
      { path: 'src/app.js', kind: 'modified' }
    ],
    hasMore: false
  });
  assert.deepEqual(await worktree.change('src/app.js', snapshot.head), {
    previous: 'export const answer = 41;\n',
    current: 'export const answer = 42;\n'
  });
  assert.deepEqual(await worktree.change('deleted.txt', snapshot.head), { previous: 'before\n\n', current: null });
  assert.deepEqual(await worktree.change('added.txt', snapshot.head), { previous: null, current: 'added\n' });
  for (const name of ['src/alias.js', 'binary.txt', '.env', '../app.js', 'unknown.txt'])
    await assert.rejects(worktree.change(name, snapshot.head));
  git('add', 'src/app.js');
  git(
    '-c',
    'user.name=Fixture',
    '-c',
    'user.email=fixture@example.invalid',
    '-c',
    'commit.gpgsign=false',
    'commit',
    '-qm',
    'Review complete'
  );
  await assert.rejects(worktree.change('deleted.txt', snapshot.head));
  assert.equal(
    (await worktree.changes()).files.some(file => file.path === 'src/app.js'),
    false
  );
});

test('浏览器只能列出受允许的 Git 索引文本路径，并用同一 HEAD 读取工作树内容', async t => {
  const { root, git } = await repository(t);
  await writeFile(join(root, 'ignored.js'), 'ignored');
  await writeFile(join(root, 'untracked.js'), 'untracked');
  await writeFile(join(root, 'binary.txt'), Buffer.from([0]));
  await symlink('src/app.js', join(root, 'shortcut.js'));
  git('add', 'binary.txt', 'shortcut.js');
  const tree = await codingWorktree(root);
  const head = git('rev-parse', 'HEAD');
  assert.deepEqual(await tree.files(), { head, paths: ['binary.txt', 'src/app.js'], hasMore: false });
  await writeFile(join(root, 'src/app.js'), 'Live change\n');
  assert.deepEqual(await tree.file('src/app.js', head), { content: 'Live change\n' });
  for (const path of ['binary.txt', 'ignored.js', 'untracked.js', 'shortcut.js', '.env', '../app.js']) {
    await assert.rejects(tree.file(path, head));
  }
  await assert.rejects(tree.file('src/app.js', 'a'.repeat(40)));
  git('switch', '-qc', 'other');
  await assert.rejects(tree.files(), /changed repository or branch/u);
  await assert.rejects(tree.file('src/app.js', head), /changed repository or branch/u);
});
