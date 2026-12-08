import { createHash } from 'node:crypto';
import { lstat, mkdir, mkdtemp, realpath, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

async function privateDirectory(directory) {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const stat = await lstat(directory);
  if (!stat.isDirectory() || (process.getuid && (stat.uid !== process.getuid() || (stat.mode & 0o077) !== 0))) {
    throw new Error('History directory must be private to the operator');
  }
}

async function linkTranscripts(directory, root) {
  if (!isAbsolute(root)) throw new Error('Claude transcript root must be an absolute path');
  const workspace = await realpath(directory);
  const projectName = `aiao-coding-${createHash('sha256').update(workspace).digest('hex').slice(0, 52)}`;
  const transcriptDirectory = join(root, projectName);
  await privateDirectory(transcriptDirectory);
  const projects = join(workspace, '.claude', 'projects');
  await mkdir(projects, { recursive: true, mode: 0o700 });
  if ((await realpath(projects)) !== projects) throw new Error('Claude configuration must remain inside the workspace');
  const path = join(projects, projectName);
  await symlink(transcriptDirectory, path, 'junction').catch(async error => {
    if (error.code !== 'EEXIST' || (await realpath(path)) !== (await realpath(transcriptDirectory))) throw error;
  });
  return { projectName, transcriptDirectory };
}

/** 临时会话随网关关闭，持久会话按来源隔离。进程退出时系统释放 SQLite 写锁。 */
export async function operatorWorkspace(origin, historyRoot, worktree, projectId, transcriptRoot) {
  if (historyRoot === undefined) {
    const directory = await mkdtemp(join(tmpdir(), 'aiao-coding-'));
    return { directory, close: () => rm(directory, { recursive: true, force: true, maxRetries: 4 }) };
  }
  if (!isAbsolute(historyRoot)) throw new Error('History root must be an absolute path');
  const scope =
    projectId ? JSON.stringify([origin, projectId, worktree.origin, worktree.branch])
    : worktree ? JSON.stringify([origin, worktree.origin, worktree.branch])
    : origin;
  const key = createHash('sha256').update(scope).digest('hex');
  const directory = join(historyRoot, `aiao-coding-${key}`);
  await privateDirectory(directory);
  const lease = new DatabaseSync(join(directory, '.operator.sqlite'));
  try {
    lease.exec('BEGIN EXCLUSIVE');
    const transcripts = transcriptRoot && (await linkTranscripts(directory, transcriptRoot));
    return { directory, ...transcripts, close: () => lease.close() };
  } catch (error) {
    lease.close();
    throw error;
  }
}
