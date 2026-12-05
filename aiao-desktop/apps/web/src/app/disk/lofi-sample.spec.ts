import { describe, expect, it, vi } from 'vitest';

import { lofiLoopBytes } from './formats/lofi-loop';
import { stubFile } from './formats/stubs';
import { LOFI_SAMPLE_PATH, upgradeLofiSample } from './lofi-sample';
import { MemoryDiskStore } from './memory-disk-store';

describe('内置 MP3 样例升级', () => {
  it('只升级一次旧版静音样例', async () => {
    const store = new MemoryDiskStore();
    await store.write(LOFI_SAMPLE_PATH, stubFile('mp3'));
    const replace = vi.spyOn(store, 'replace');
    await upgradeLofiSample(store);
    await upgradeLofiSample(store);
    expect(await store.read(LOFI_SAMPLE_PATH)).toEqual(lofiLoopBytes());
    expect(replace).toHaveBeenCalledOnce();
  });

  it('保留同一路径下用户写入的等长但内容不同的文件', async () => {
    const store = new MemoryDiskStore();
    const edited = stubFile('mp3');
    edited[10] = 0;
    await store.write(LOFI_SAMPLE_PATH, edited);
    await upgradeLofiSample(store);
    expect(await store.read(LOFI_SAMPLE_PATH)).toEqual(edited);
  });

  it('保留样例已被移走后的磁盘状态', async () => {
    const store = new MemoryDiskStore();
    await upgradeLofiSample(store);
    expect(await store.kindOf(LOFI_SAMPLE_PATH)).toBeNull();
  });
});
