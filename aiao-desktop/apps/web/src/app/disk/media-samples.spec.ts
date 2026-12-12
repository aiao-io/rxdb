import { describe, expect, it, vi } from 'vitest';

import { HOME } from './disk-path';
import { lofiLoopBytes } from './formats/lofi-loop';
import { sampleVideoBytes } from './formats/sample-video';
import { stubFile } from './formats/stubs';
import { LOFI_SAMPLE_PATH, upgradeMediaSamples } from './media-samples';
import { MemoryDiskStore } from './memory-disk-store';

const mp4 = [...HOME, 'Movies', 'interaction-study.mp4'];
const mov = [...HOME, 'Movies', 'capture-timelapse.mov'];
const download = [...HOME, 'Downloads', 'render-final.mp4'];

const legacy = [
  [LOFI_SAMPLE_PATH, 'mp3', lofiLoopBytes()],
  [mp4, 'mp4', sampleVideoBytes('mp4')],
  [mov, 'mov', sampleVideoBytes('mov')],
  [download, 'mp4', sampleVideoBytes('mp4')]
] as const;

describe('内置媒体样例升级', () => {
  it.each(legacy)('%j 在内容一致时升级一次', async (path, format, playable) => {
    const store = new MemoryDiskStore();
    await store.write(path, stubFile(format));
    const replace = vi.spyOn(store, 'replace');
    await upgradeMediaSamples(store);
    await upgradeMediaSamples(store);
    expect(await store.read(path)).toEqual(playable);
    expect(replace).toHaveBeenCalledOnce();
  });

  it('保留同一路径下等长但内容不同的文件', async () => {
    const store = new MemoryDiskStore();
    const edited = stubFile('mov');
    edited[8] = 0;
    await store.write(mov, edited);
    await upgradeMediaSamples(store);
    expect(await store.read(mov)).toEqual(edited);
  });

  it('保留已移走的样例和同名文件夹', async () => {
    const store = new MemoryDiskStore();
    await store.mkdir(mov);
    await upgradeMediaSamples(store);
    expect(await store.kindOf(mp4)).toBeNull();
    expect(await store.kindOf(mov)).toBe('directory');
  });
});
