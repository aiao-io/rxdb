import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

/** 相对路径、大小与 SHA-256，是验收和发布共同使用的清单格式。 */
export async function inventoryFiles(root, visit) {
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.isDirectory()) continue;
    const absolute = join(entry.parentPath, entry.name);
    const path = relative(root, absolute).split(sep).join('/');
    if (!entry.isFile()) throw new Error(`产物含非普通文件：${path}`);
    const bytes = await readFile(absolute);
    files.push({ path, size: bytes.length, sha256: sha256(bytes) });
    visit?.(path, bytes);
  }
  return files.sort((a, b) => (a.path < b.path ? -1 : Number(a.path > b.path)));
}

/** 输入必须是 inventoryFiles 生成的已排序清单。 */
export function inventorySha256(files) {
  return sha256(JSON.stringify(files));
}
