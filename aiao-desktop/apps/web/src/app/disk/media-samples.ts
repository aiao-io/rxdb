import { DiskPath, HOME } from './disk-path';
import type { DiskStore } from './disk-store';

const LEGACY_SIZES = { mp3: 10 + 77 * 417, mp4: 48, mov: 36 } as const;

interface MediaSample {
  readonly path: DiskPath;
  readonly format: keyof typeof LEGACY_SIZES;
  readonly load: () => Promise<Uint8Array>;
}

export const LOFI_SAMPLE_PATH = [...HOME, 'Music', 'lofi-loop.mp3'] as const;

const mp4: MediaSample = {
  path: [...HOME, 'Movies', 'interaction-study.mp4'],
  format: 'mp4',
  load: async () => (await import('./formats/sample-video')).sampleVideoBytes('mp4')
};

export const MEDIA_SAMPLES: readonly MediaSample[] = [
  { path: LOFI_SAMPLE_PATH, format: 'mp3', load: async () => (await import('./formats/lofi-loop')).lofiLoopBytes() },
  mp4,
  {
    path: [...HOME, 'Movies', 'capture-timelapse.mov'],
    format: 'mov',
    load: async () => (await import('./formats/sample-video')).sampleVideoBytes('mov')
  }
];

const LEGACY_SAMPLES = [...MEDIA_SAMPLES, { ...mp4, path: [...HOME, 'Downloads', 'render-final.mp4'] }];

/** 在磁盘锁内更新与原版样例逐字节一致的文件。 */
export async function upgradeMediaSamples(store: DiskStore): Promise<void> {
  for (const { path, format, load } of LEGACY_SAMPLES) {
    if ((await store.kindOf(path)) !== 'file') continue;
    if ((await store.info(path)).size !== LEGACY_SIZES[format]) continue;
    const { stubFile } = await import('./formats/stubs');
    const original = stubFile(format);
    const bytes = await store.read(path);
    if (original.length === bytes.length && original.every((byte, index) => byte === bytes[index]))
      await store.replace(path, await load());
  }
}
