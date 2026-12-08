import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { link, lstat, mkdtemp, open, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join } from 'node:path';
import { worktreeCandidates } from './overlay-capture.mjs';
import { readOverlayRepository, readProjectRepository, worktreeGit } from './overlay-repository.mjs';
import { allowedFileName } from './workspace-path.mjs';
import { fastForwardWorktree } from './worktree-sync.mjs';

export const maxWorktreeBytes = 8192;
export const worktreeTools = ['list_files', 'read_file', 'write_file'].map(name => `mcp__workspace__${name}`);

export function allowedWorktreePath(name) {
  return typeof name === 'string' && name.length <= 240 && name.split('/').every(allowedFileName);
}

const maxChangedPaths = 100;
const maxIndexedPaths = 1999;

function decodeText(bytes) {
  if (bytes.length > maxWorktreeBytes || bytes.includes(0)) throw reject();
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
}

const versionOf = bytes => createHash('sha256').update(bytes).digest('hex');
const reject = () => new Error('Gateway refused access to the task worktree path');

async function fileSnapshot(path) {
  try {
    const stat = await lstat(path);
    if (!stat.isFile() || stat.nlink !== 1) throw reject();
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
  const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const stat = await file.stat();
    if (!stat.isFile() || stat.nlink !== 1 || stat.size > maxWorktreeBytes) throw reject();
    const buffer = Buffer.alloc(maxWorktreeBytes + 1);
    const { bytesRead } = await file.read(buffer);
    const bytes = buffer.subarray(0, bytesRead);
    const content = decodeText(bytes);
    return { version: versionOf(bytes), content, mode: stat.mode & 0o777 };
  } finally {
    await file.close();
  }
}

/** 只向模型开放选定的工作树，仓库和分支不能在会话中静默切换。 */
export async function codingWorktree(directory, { project = false } = {}) {
  if (!isAbsolute(directory)) throw new Error('Select an absolute coding worktree path');
  const root = await realpath(directory);
  const readIdentity = project ? readProjectRepository : readOverlayRepository;
  const selected = await readIdentity(root);
  if (!selected)
    throw new Error(
      project ?
        'Select a Git worktree with an initial commit'
      : 'Select a GitHub worktree with a checked-out branch and an initial commit'
    );
  const git = worktreeGit(root);
  const gitBytes = worktreeGit(root, true);

  async function identity() {
    if ((await realpath(root)) !== root) throw reject();
    if (project && (await lstat(join(root, '.git'))).isSymbolicLink()) throw reject();
    const current = await readIdentity(root);
    if (!current || current.origin !== selected.origin || current.branch !== selected.branch)
      throw new Error('The coding worktree changed repository or branch. Restart the gateway to select it.');
    return current;
  }

  async function projectPath(name) {
    let directory = root;
    for (const part of name.split('/').slice(0, -1)) {
      directory = join(directory, part);
      const metadata = await lstat(join(directory, '.git')).catch(error => {
        if (error.code !== 'ENOENT') throw error;
      });
      if (metadata) return false;
    }
    return true;
  }

  async function resolvePath(name, signal) {
    signal.throwIfAborted();
    if (!allowedWorktreePath(name)) throw reject();
    await identity();
    const path = join(root, name);
    if ((await realpath(dirname(path))) !== dirname(path)) throw reject();
    if (project && !(await projectPath(name))) throw reject();
    if ((await git('check-ignore', '--quiet', '--', name)) !== null) throw reject();
    signal.throwIfAborted();
    return path;
  }

  async function candidateFiles() {
    const status = await git(
      'status',
      '--porcelain=v2',
      '-z',
      '--no-renames',
      '--untracked-files=all',
      '--ignore-submodules=all'
    );
    return worktreeCandidates(status).filter(([path]) => allowedWorktreePath(path));
  }

  async function reviewPath(name) {
    const path = join(root, name);
    try {
      const stat = await lstat(path);
      if (!stat.isFile() || stat.nlink !== 1 || (await realpath(dirname(path))) !== dirname(path)) return undefined;
      if (project && !(await projectPath(name))) return undefined;
      return path;
    } catch (error) {
      if (error.code === 'ENOENT') return null;
      throw error;
    }
  }

  async function assertHead(head) {
    if ((await identity()).baseCommit !== head) throw new Error('The branch HEAD changed. Refresh changes.');
  }

  async function changes() {
    const { baseCommit: head } = await identity();
    const files = [];
    for (const [path, baseOid] of await candidateFiles()) {
      const current = await reviewPath(path);
      if (current === undefined || (!current && !baseOid)) continue;
      files.push({
        path,
        kind:
          current ?
            baseOid ? 'modified'
            : 'added'
          : 'deleted'
      });
      if (files.length > maxChangedPaths) break;
    }
    await assertHead(head);
    return { head, files: files.slice(0, maxChangedPaths), hasMore: files.length > maxChangedPaths };
  }

  async function change(name, head) {
    if (!allowedWorktreePath(name)) throw reject();
    await assertHead(head);
    const entry = (await candidateFiles()).find(([path]) => path === name);
    if (!entry) throw reject();
    const [, baseOid] = entry;
    const path = await reviewPath(name);
    if (path === undefined) throw reject();
    const snapshot = path ? await fileSnapshot(path) : null;
    let previous = null;
    if (baseOid) {
      const size = await git('cat-file', '-s', baseOid);
      if (size === null || Number(size) > maxWorktreeBytes) throw reject();
      previous = decodeText(await gitBytes('cat-file', 'blob', baseOid));
    }
    await assertHead(head);
    return { previous, current: snapshot?.content ?? null };
  }

  async function list(signal) {
    await identity();
    const paths = await git('ls-files', '-z');
    signal.throwIfAborted();
    return [...new Set(paths.split('\0').filter(allowedWorktreePath))].slice(0, 1999);
  }

  async function read(name, signal) {
    const snapshot = await fileSnapshot(await resolvePath(name, signal));
    if (!snapshot) throw reject();
    const { version, content } = snapshot;
    return { version, content };
  }

  async function indexedFiles(path) {
    const args = path ? ['--', path] : [];
    const entries = await git('--literal-pathspecs', 'ls-files', '--stage', '-z', ...args);
    return entries.split('\0').flatMap(entry => {
      const match = /^100(?:644|755) [a-f\d]+ 0\t(.+)$/u.exec(entry);
      return match && allowedWorktreePath(match[1]) ? [match[1]] : [];
    });
  }

  async function files() {
    const { baseCommit: head } = await identity();
    const paths = await indexedFiles();
    await assertHead(head);
    return { head, paths: paths.slice(0, maxIndexedPaths), hasMore: paths.length > maxIndexedPaths };
  }

  async function file(name, head, signal = new AbortController().signal) {
    if (!allowedWorktreePath(name)) throw reject();
    await assertHead(head);
    if (!(await indexedFiles(name)).includes(name)) throw reject();
    const { content } = await read(name, signal);
    await assertHead(head);
    signal.throwIfAborted();
    return { content };
  }

  async function versionedSnapshot(path, version) {
    const snapshot = await fileSnapshot(path);
    if ((snapshot?.version ?? null) !== version) throw new Error('Read the current file before writing');
    return snapshot;
  }

  async function review(name, version, signal) {
    const snapshot = await versionedSnapshot(await resolvePath(name, signal), version);
    signal.throwIfAborted();
    return snapshot?.content ?? null;
  }

  async function write({ name, version, content }, signal) {
    const path = await resolvePath(name, signal);
    if (typeof content !== 'string' || Buffer.byteLength(content) > maxWorktreeBytes || content.includes('\0'))
      throw reject();
    const snapshot = await versionedSnapshot(path, version);
    const staging = await mkdtemp(join(dirname(path), '.cladue-'));
    try {
      const temporary = join(staging, 'content');
      await writeFile(temporary, content, { mode: snapshot?.mode ?? 0o644, signal });
      await resolvePath(name, signal);
      if ((await fileSnapshot(path))?.version !== snapshot?.version) throw new Error('The file changed while editing');
      signal.throwIfAborted();
      if (snapshot) await rename(temporary, path);
      else await link(temporary, path);
    } finally {
      await rm(staging, { recursive: true, force: true });
    }
  }

  let syncing = false;
  async function sync(frame, signal) {
    if (syncing) throw new Error('busy');
    syncing = true;
    try {
      return await fastForwardWorktree(
        {
          identity,
          git: worktreeGit(root, false, { signal }),
          fetchBranch: worktreeGit(root, false, { signal, fetch: true })
        },
        frame
      );
    } finally {
      syncing = false;
    }
  }

  return {
    path: root,
    selected,
    identity,
    list,
    read,
    review,
    write,
    changes,
    change,
    files,
    file,
    ...(selected.origin && { sync })
  };
}
