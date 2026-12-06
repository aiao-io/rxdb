import { cp, mkdtempDisposable, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inventoryFiles, inventorySha256 } from '../../../../scripts/artifact-inventory.mjs';

/** 整轮验收使用同一份副本；报告的完整摘要可与发布守卫直接对账。 */
export async function snapshotDesktopArtifact(source) {
  const index = join(source, 'index.html');
  const before = await readFile(index);
  const sourceInventory = inventorySha256(await inventoryFiles(source));
  const snapshot = await mkdtempDisposable(join(tmpdir(), 'aiao-desktop-smoke-'));
  try {
    await cp(source, snapshot.path, { recursive: true });
    const [files, copied, after] = await Promise.all([
      inventoryFiles(snapshot.path),
      readFile(join(snapshot.path, 'index.html')),
      readFile(index)
    ]);
    const fingerprint = inventorySha256(files);
    if (!before.equals(copied) || !before.equals(after) || fingerprint !== sourceInventory)
      throw new Error('复制期间桌面构建发生变化，请在构建结束后复跑。');
    const identity = {
      files: files.length,
      indexSha256: files.find(file => file.path === 'index.html').sha256,
      inventorySha256: fingerprint
    };
    return { root: snapshot.path, identity, [Symbol.asyncDispose]: snapshot.remove };
  } catch (error) {
    await snapshot.remove();
    throw error;
  }
}
