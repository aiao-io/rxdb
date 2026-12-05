import { HOME } from './disk-path';
import type { DiskStore } from './disk-store';

export const LOFI_SAMPLE_PATH = [...HOME, 'Music', 'lofi-loop.mp3'] as const;
const LEGACY_BYTES = 10 + 77 * 417;

/** 将原路径下字节与旧静音样例完全一致的文件更新为可听的样例。调用方持有磁盘锁。 */
export async function upgradeLofiSample(store: DiskStore): Promise<void> {
  if ((await store.kindOf(LOFI_SAMPLE_PATH)) !== 'file') return;
  if ((await store.info(LOFI_SAMPLE_PATH)).size !== LEGACY_BYTES) return;
  const { stubFile } = await import('./formats/stubs');
  const original = stubFile('mp3');
  const bytes = await store.read(LOFI_SAMPLE_PATH);
  if (original.length !== bytes.length || !original.every((byte, index) => byte === bytes[index])) return;
  const { lofiLoopBytes } = await import('./formats/lofi-loop');
  await store.replace(LOFI_SAMPLE_PATH, lofiLoopBytes());
}
