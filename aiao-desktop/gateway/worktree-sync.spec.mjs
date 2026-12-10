import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fastForwardWorktree } from './worktree-sync.mjs';

const before = 'a'.repeat(40);
const after = 'b'.repeat(40);
const identity = { origin: 'https://github.com/example/notebook', branch: 'task', baseCommit: before };
const request = { origin: identity.origin, branch: identity.branch, baseCommit: before, head: after };

function fixture({ dirty = false, fetched = after, ancestor = true } = {}) {
  const calls = [];
  let head = before;
  const git = async (...args) => {
    calls.push(args);
    if (args[0] === 'status') return dirty ? '?? draft' : '';
    if (args[0] === 'rev-parse') return fetched;
    if (args[0] === 'merge-base') return ancestor ? '' : null;
    if (args.includes('merge')) head = args.at(-1);
    return '';
  };
  const sync = frame => fastForwardWorktree({ identity: async () => ({ ...identity, baseCommit: head }), git }, frame);
  return { calls, sync };
}

test('only the requested upstream commit can update the clean selected worktree', async () => {
  const { sync, calls } = fixture();
  assert.deepEqual(await sync(request), { head: after });
  assert.ok(calls.some(args => args.includes('refs/heads/task')));
  assert.ok(calls.some(args => args.includes('merge') && args.includes('--ff-only') && args.at(-1) === after));
});

test('dirty, diverged, moved and unrelated worktrees reject the update', async () => {
  for (const [options, frame, reason] of [
    [{ dirty: true }, request, 'dirty'],
    [{ ancestor: false }, request, 'diverged'],
    [{ fetched: before }, request, 'upstream_changed'],
    [{}, { ...request, origin: 'https://github.com/other/project' }, 'workspace_changed'],
    [{}, { ...request, head: 'main' }, 'workspace_changed']
  ]) {
    const { sync, calls } = fixture(options);
    await assert.rejects(sync(frame), { message: reason });
    assert.equal(
      calls.some(args => args.includes('merge')),
      false
    );
  }
});

test('sync advances actual Git HEAD and updates the checked-out file', async t => {
  const { execFileSync } = await import('node:child_process');
  const { mkdtemp, readFile, rm, writeFile } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const root = await mkdtemp(join(tmpdir(), 'cladue-sync-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  git('init', '-q', '-b', 'task');
  const file = join(root, 'answer.js');
  const save = async text => {
    await writeFile(file, text);
    git('add', 'answer.js');
    git(
      '-c',
      'user.name=Fixture',
      '-c',
      'user.email=fixture@example.invalid',
      '-c',
      'commit.gpgsign=false',
      'commit',
      '-qm',
      'fixture'
    );
    return git('rev-parse', 'HEAD');
  };
  const baseCommit = await save('export const answer = 41;\n');
  const head = await save('export const answer = 42;\n');
  git('branch', 'published', head);
  git('reset', '--hard', baseCommit);
  const current = () => ({ ...identity, baseCommit: git('rev-parse', 'HEAD') });
  const fetchBranch = async (...args) => git(...args.slice(0, -2), '.', 'refs/heads/published');
  const run = async (...args) => {
    try {
      return git(...args);
    } catch (error) {
      if (error.status === 1) return null;
      throw error;
    }
  };
  assert.deepEqual(
    await fastForwardWorktree({ git: run, identity: current, fetchBranch }, { ...identity, baseCommit, head }),
    { head }
  );
  assert.equal(git('symbolic-ref', '--short', 'HEAD'), 'task');
  assert.equal(await readFile(file, 'utf8'), 'export const answer = 42;\n');
});
