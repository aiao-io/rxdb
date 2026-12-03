import { cp, mkdtempDisposable, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** 整轮冒烟使用同一份产物，避免并发构建换掉尚未加载的模块。 */
export async function snapshotDesktopArtifact(source) {
  const index = join(source, 'index.html');
  const before = await readFile(index);
  const snapshot = await mkdtempDisposable(join(tmpdir(), 'aiao-desktop-smoke-'));
  try {
    await cp(source, snapshot.path, { recursive: true, dereference: true });
    const [copied, after] = await Promise.all([readFile(join(snapshot.path, 'index.html')), readFile(index)]);
    if (!before.equals(copied) || !before.equals(after))
      throw new Error('复制期间桌面构建发生变化，请在构建结束后复跑。');
    return { root: snapshot.path, [Symbol.asyncDispose]: snapshot.remove };
  } catch (error) {
    await snapshot.remove();
    throw error;
  }
}
