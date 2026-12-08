import { createHash, randomUUID } from 'node:crypto';
import { constants } from 'node:fs';
import { lstat, open, realpath } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { readOverlayRepository, worktreeGit } from './overlay-repository.mjs';
import { allowedFileName } from './workspace-path.mjs';

export function worktreeCandidates(status) {
  const result = new Map();
  for (const record of status.split('\0')) {
    const tracked = /^1 \S+ N\.\.\. (\d+) \d+ \d+ ([a-f\d]+) [a-f\d]+ (.+)$/su.exec(record);
    const path = tracked?.[3] ?? (record.startsWith('? ') && record.slice(2));
    if (!path || !path.split('/').every(allowedFileName)) continue;
    if (tracked && !['000000', '100644', '100755'].includes(tracked[1])) continue;
    const baseOid = tracked && tracked[1] !== '000000' ? tracked[2] : null;
    result.set(path, baseOid ?? result.get(path) ?? null);
  }
  return [...result].sort(([a], [b]) => (a < b ? -1 : 1));
}

const unsafe = Symbol('unsupported file');
const changedDuringCapture = new Error('Working tree changed during capture');

async function readBlob(root, path, algorithm, payload) {
  const name = join(root, path);
  try {
    let parent = root;
    for (const part of path.split('/').slice(0, -1)) {
      parent = join(parent, part);
      if (!(await lstat(parent)).isDirectory()) return unsafe;
    }
    const file = await open(name, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    try {
      const stat = await file.stat({ bigint: true });
      if (!stat.isFile() || stat.nlink !== 1n || (await realpath(dirname(name))) !== parent) return unsafe;
      const hash = createHash(algorithm).update(`blob ${stat.size}\0`);
      const chunks = [];
      let position = 0;
      for await (const chunk of file.createReadStream({ autoClose: false })) {
        hash.update(chunk);
        if (payload && position < payload.end && position + chunk.length > payload.start) {
          chunks.push(chunk.subarray(Math.max(0, payload.start - position), payload.end - position));
        }
        position += chunk.length;
      }
      const after = await file.stat({ bigint: true });
      if (after.ctimeNs !== stat.ctimeNs) throw changedDuringCapture;
      const hasRange = payload && (payload.start < position || (position === 0 && payload.start === 0));
      return { oid: hash.digest('hex'), size: Number(stat.size), bytes: hasRange ? Buffer.concat(chunks) : null };
    } finally {
      await file.close();
    }
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    if (error.code === 'ELOOP') return unsafe;
    throw error;
  }
}

/** 每次完整采样成功后替换元数据。载荷按版本现读，仅保留当次请求的字节。 */
export function overlayCapture(
  directory,
  git = worktreeGit(directory),
  readIdentity = () => readOverlayRepository(directory)
) {
  let previous = new Map();
  let scope;
  let pending = Promise.resolve();
  async function scan(wanted, version, range) {
    const identity = await readIdentity();
    const next = new Map();
    let bytes = null;
    const key = JSON.stringify(identity);
    if (identity) {
      const root = await realpath(directory);
      const status = await git(
        'status',
        '--porcelain=v2',
        '-z',
        '--no-renames',
        '--untracked-files=all',
        '--ignore-submodules=all'
      );
      for (const [path, baseOid] of worktreeCandidates(status)) {
        const prior = key === scope ? previous.get(path) : null;
        const payload = path === wanted && prior?.version === version ? range : null;
        const blob = await readBlob(root, path, identity.baseCommit.length === 40 ? 'sha1' : 'sha256', payload);
        if (blob === unsafe || (blob?.oid ?? null) === baseOid) continue;
        const change =
          blob ?
            baseOid ? 'modified'
            : 'added'
          : 'deleted';
        const oid = blob?.oid ?? null;
        const same = prior?.oid === oid && prior.change === change;
        next.set(
          path,
          same ? prior : (
            {
              path,
              oid,
              change,
              size: blob?.size ?? 0,
              baseCommit: identity.baseCommit,
              capturedAt: Date.now(),
              version: randomUUID()
            }
          )
        );
        if (payload && same) bytes = blob?.bytes ?? null;
      }
      if (JSON.stringify(await readIdentity()) !== key) throw changedDuringCapture;
    }
    previous = next;
    scope = key;
    return { snapshot: { identity, rows: [...next.values()] }, bytes };
  }
  function enqueue(path, version, range) {
    const result = pending.then(async () => {
      try {
        return await scan(path, version, range);
      } catch (error) {
        if (error !== changedDuringCapture) throw error;
        return scan(path, version, range);
      }
    });
    pending = result.then(
      () => undefined,
      () => undefined
    );
    return result;
  }
  return {
    snapshot: async () => (await enqueue()).snapshot,
    content: async (path, version, offset = 0, length = 65536) => {
      if (!Number.isSafeInteger(offset) || offset < 0 || !Number.isInteger(length) || length < 1 || length > 65536)
        return null;
      return (await enqueue(path, version, { start: offset, end: offset + length })).bytes;
    }
  };
}
