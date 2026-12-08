import { createHash } from 'node:crypto';
import { lstat, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/** 临时会话随网关关闭，显式保存的转录按来源隔离。进程退出时系统释放 SQLite 写锁。 */
export async function operatorWorkspace(origin, historyRoot, worktree, projectId) {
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
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const stat = await lstat(directory);
  if (!stat.isDirectory() || (process.getuid && (stat.uid !== process.getuid() || (stat.mode & 0o077) !== 0))) {
    throw new Error('History directory must be private to the operator');
  }
  const lease = new DatabaseSync(join(directory, '.operator.sqlite'));
  try {
    lease.exec('BEGIN EXCLUSIVE');
    return { directory, close: () => lease.close() };
  } catch (error) {
    lease.close();
    throw error;
  }
}
