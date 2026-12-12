import { createHash } from 'node:crypto';
import { lstat, readdir, realpath } from 'node:fs/promises';
import { basename, isAbsolute, join, relative, sep } from 'node:path';
import { readProjectRepository } from './overlay-repository.mjs';

async function statGit(directory) {
  const stat = await lstat(join(directory, '.git')).catch(error => {
    if (error.code !== 'ENOENT') throw error;
  });
  return stat?.isDirectory() || stat?.isFile();
}

async function insideDirectory(path) {
  return (
    (await realpath(path).catch(error => {
      if (!['ENOENT', 'EACCES', 'EPERM'].includes(error.code)) throw error;
    })) === path
  );
}

async function projectAt(path) {
  if (!(await statGit(path))) return false;
  return Boolean(await readProjectRepository(path).catch(() => null));
}

/** 项目由服务端发现，客户端只提交项目 ID。 */
export async function projectCatalog(directory) {
  if (!isAbsolute(directory)) throw new Error('Projects root must be an absolute path');
  const root = await realpath(directory);
  if (!(await lstat(root)).isDirectory()) throw new Error('Projects root must be a directory');
  const known = new Map();
  const ignoredDirectories = new Set(['.git', 'node_modules']);

  async function list() {
    const found = new Map();
    const pending = [root];
    while (pending.length) {
      const path = pending.pop();
      if (!(await insideDirectory(path))) continue;
      if (await projectAt(path)) {
        const name = relative(root, path).split(sep).join('/') || basename(root);
        const id = createHash('sha256').update(path).digest('hex');
        found.set(id, { id, name, path });
      }
      const entries = await readdir(path, { withFileTypes: true }).catch(error => {
        if (path === root || !['ENOENT', 'EACCES', 'EPERM'].includes(error.code)) throw error;
        return [];
      });
      for (const entry of entries) {
        if (entry.isDirectory() && !ignoredDirectories.has(entry.name)) pending.push(join(path, entry.name));
      }
    }
    known.clear();
    for (const [id, row] of found) known.set(id, row);
    return [...found.values()].sort((a, b) => a.name.localeCompare(b.name)).map(({ id, name }) => ({ id, name }));
  }

  async function resolve(id) {
    const row = known.get(id);
    if (!row || !(await insideDirectory(row.path)) || !(await statGit(row.path)))
      throw new Error('Project unavailable');
    return row.path;
  }

  return { list, resolve };
}
