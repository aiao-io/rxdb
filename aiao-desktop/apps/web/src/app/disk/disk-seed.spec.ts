import { describe, expect, it, vi } from 'vitest';

import { DESKTOP, HOME } from './disk-path';
import { SeedImage, buildSeed, writeSeed } from './disk-seed';
import { readPdfText } from './formats/pdf';
import { stubFile } from './formats/stubs';
import { MemoryDiskStore } from './memory-disk-store';

const decode = (bytes: Uint8Array): string => new TextDecoder().decode(bytes);
const fakeImage = (image: SeedImage): Promise<Uint8Array> =>
  Promise.resolve(new TextEncoder().encode(`${image.format}:${image.width}x${image.height}`));

const SAMPLE_FILES = [
  'Users/stevejobs/Desktop/Projects/desktop-web/index.html',
  'Users/stevejobs/Desktop/prasenx.txt',
  'Users/stevejobs/Desktop/Screenshot 2026-07-27 at 4.34.11 PM.png',
  'Users/stevejobs/Desktop/Interface Guidelines.pdf',
  'Users/stevejobs/Documents/Writing/on-restraint.md',
  'Users/stevejobs/Music/lofi-loop.mp3',
  'Users/stevejobs/Movies/interaction-study.mp4',
  'Users/stevejobs/Movies/capture-timelapse.mov'
];

const SYSTEM_FOLDERS = [
  'Applications',
  'Library/Caches',
  'Library/Fonts',
  'Library/Preferences',
  'System/Library',
  'System/Volumes',
  'Users/stevejobs/Desktop',
  'Users/stevejobs/Documents',
  'Users/stevejobs/Downloads',
  'Users/stevejobs/Movies',
  'Users/stevejobs/Music',
  'Users/stevejobs/Pictures',
  'Users/stevejobs/Public',
  'Users/stevejobs/Public/Drop Box',
  'Users/stevejobs/.Trash',
  'Users/Shared'
];

async function seededStore(): Promise<MemoryDiskStore> {
  const store = new MemoryDiskStore();
  await writeSeed(store, buildSeed(), fakeImage);
  return store;
}

describe('buildSeed', () => {
  it('每种示例格式只带一份，并创建系统目录', () => {
    const seed = buildSeed();
    const files = seed.files.map(file => file.path.join('/'));
    expect(files.toSorted()).toEqual(SAMPLE_FILES.toSorted());
    expect(seed.folders.map(folder => folder.join('/'))).toEqual(expect.arrayContaining(SYSTEM_FOLDERS));
  });

  it('内置磁盘不自带 .app 包：它们是应用清单的系统投影，由应用目录服务对账写入（D-17）', () => {
    const seed = buildSeed();
    expect(seed.files.filter(file => file.path[0] === 'Applications')).toEqual([]);
    expect(seed.folders.map(folder => folder.join('/'))).toContain('Applications');
  });

  it('使用一张低分辨率截图演示 Finder 图片预览', () => {
    const images = buildSeed().files.flatMap(file => (file.content.type === 'image' ? [file] : []));
    expect(images).toHaveLength(1);
    expect(images[0]?.content).toMatchObject({
      type: 'image',
      image: { format: 'png', screenshot: true, width: 720, height: 450 }
    });
  });
});

describe('writeSeed', () => {
  it('同一批初始文件独立写入，失败时等待在途写入结束再释放卷', async () => {
    const store = new MemoryDiskStore();
    const pending = Promise.withResolvers<void>();
    const entered: string[] = [];
    const write = vi.spyOn(store, 'write').mockImplementation(async path => {
      const name = path.at(-1) ?? '';
      entered.push(name);
      if (name === 'a') throw new Error('disk full');
      await pending.promise;
    });
    const files = ['a', 'b', 'c', 'd', 'e'].map(name => ({
      path: ['root', name],
      content: { type: 'text' as const, text: name }
    }));
    let settled = false;
    const result = writeSeed(store, { folders: [], files }, fakeImage).catch(error => {
      settled = true;
      return error;
    });
    try {
      await vi.waitFor(() => expect(entered).toContain('b'), { timeout: 600 });
      expect(settled).toBe(false);
      expect(entered).not.toContain('e');
    } finally {
      pending.resolve();
      expect(await result).toEqual(new Error('disk full'));
    }
    expect(write).toHaveBeenCalledTimes(4);
  });

  it('文本文件写入真实内容', async () => {
    const store = await seededStore();
    const note = decode(await store.read([...DESKTOP, 'prasenx.txt']));
    expect(note).toContain('cat prasenx.txt');
    expect(decode(await store.read([...DESKTOP, 'Projects', 'desktop-web', 'index.html']))).toContain(
      '<title>desktop-web</title>'
    );
    expect(decode(await store.read([...HOME, 'Documents', 'Writing', 'on-restraint.md']))).toMatch(/^# /);
  });

  it('PDF 能读回界面指南的各节，MP3 含可播放的音频帧', async () => {
    const store = await seededStore();
    const guidelines = readPdfText(await store.read([...DESKTOP, 'Interface Guidelines.pdf']));
    expect(guidelines?.title).toBe('Interface Guidelines');
    expect(guidelines?.sections.map(section => section.title)).toEqual([
      '1 · Materials',
      '2 · Depth',
      '3 · Motion',
      '4 · Pointer',
      '5 · Restraint'
    ]);
    const mp3 = await store.read([...HOME, 'Music', 'lofi-loop.mp3']);
    expect(mp3.length).toBeGreaterThan(1000);
    expect([...mp3.subarray(0, 2)]).toEqual([0xff, 0xf3]);
  });

  it.each([
    ['interaction-study.mp4', 'mp4', 'ftypisom'],
    ['capture-timelapse.mov', 'mov', 'ftypqt  ']
  ] as const)('内置 %s 含视频轨道和帧数据', async (name, format, header) => {
    const store = await seededStore();
    const bytes = await store.read([...HOME, 'Movies', name]);
    expect(decode(bytes.subarray(4, 12))).toBe(header);
    expect(decode(bytes)).toContain('moov');
    expect(decode(bytes)).toContain('avc1');
    expect(bytes.length).toBeGreaterThan(stubFile(format).length);
  });

  it('图片交给编码器生成', async () => {
    const encode = vi.fn(fakeImage);
    const store = new MemoryDiskStore();
    await writeSeed(store, buildSeed(), encode);
    expect(decode(await store.read([...DESKTOP, 'Screenshot 2026-07-27 at 4.34.11 PM.png']))).toBe('png:720x450');
    expect(encode).toHaveBeenCalledTimes(1);
  });

  it('空文件夹也建好，包括 /Applications', async () => {
    const store = await seededStore();
    expect(await store.kindOf(['Applications'])).toBe('directory');
    expect(await store.list(['Applications'])).toEqual([]);
    expect(await store.kindOf(['Users', 'stevejobs', 'Public', 'Drop Box'])).toBe('directory');
    expect(await store.list(['Library', 'Caches'])).toEqual([]);
  });
});
