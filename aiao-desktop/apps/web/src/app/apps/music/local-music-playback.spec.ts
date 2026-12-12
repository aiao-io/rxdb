import { afterEach, describe, expect, it, vi } from 'vitest';

import { fileNode } from '../../testing/nodes';
import { LocalMusicPlayback } from './local-music-playback';

class TestAudio extends EventTarget {
  src = '';
  currentTime = 0;
  duration = Number.NaN;
  error: MediaError | null = null;
  readonly play = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
  readonly pause = vi.fn();
  readonly load = vi.fn();
  readonly removeAttribute = vi.fn(() => (this.src = ''));
}

function setup() {
  const media = new TestAudio();
  const audio = media as unknown as HTMLAudioElement;
  const bytes = Uint8Array.of(1, 2, 3);
  const read = vi.fn<() => Promise<Uint8Array>>().mockResolvedValue(bytes);
  const player = new LocalMusicPlayback(read);
  const node = fileNode('a.MP3');
  const source = vi.spyOn(URL, 'createObjectURL');
  const release = vi.spyOn(URL, 'revokeObjectURL');
  return { media, audio, bytes, read, player, node, source, release };
}

afterEach(() => vi.restoreAllMocks());

describe('Music 本地音频', () => {
  it('从磁盘读音频并播放，时长和位置来自媒体时钟', async () => {
    const { player, media, audio, node, read, bytes, source } = setup();
    await player.open(audio, node);
    expect(player.name()).toBe('a.MP3');
    expect(read).toHaveBeenCalledExactlyOnceWith(node.path);
    const blob = source.mock.calls[0][0] as Blob;
    expect(blob.type).toBe('audio/mpeg');
    expect(new Uint8Array(await blob.arrayBuffer())).toEqual(bytes);
    expect(media.play).toHaveBeenCalledOnce();
    expect(player.running()).toBe(true);
    media.duration = 10;
    media.currentTime = 2;
    media.dispatchEvent(new Event('loadedmetadata'));
    expect(player.duration()).toBe(10);
    expect(player.position()).toBe(2);
    player.seek(20);
    expect(media.currentTime).toBe(10);
    expect(player.position()).toBe(10);
    media.dispatchEvent(new Event('ended'));
    expect(player.running()).toBe(false);
    player.clear();
  });

  it('在旧文件读取完成前切歌，只会播放新文件，关闭时回收 URL', async () => {
    const { player, media, audio, node, read, bytes, source, release } = setup();
    const pending = Promise.withResolvers<Uint8Array>();
    read.mockReturnValueOnce(pending.promise);
    const opening = player.open(audio, node);
    await player.open(audio, fileNode('b.wav'));
    pending.resolve(bytes);
    await opening;
    const url = media.src;
    expect(source).toHaveBeenCalledOnce();
    expect(media.play).toHaveBeenCalledOnce();
    expect(player.name()).toBe('b.wav');
    player.clear();
    expect(release).toHaveBeenCalledExactlyOnceWith(url);
    expect(media.src).toBe('');
    expect(media.load).toHaveBeenCalledOnce();
    expect(player.name()).toBeNull();
  });

  it('读取期间暂停，让迟到的文件保持暂停并允许手动播放', async () => {
    const { player, media, audio, node, read, bytes } = setup();
    const pending = Promise.withResolvers<Uint8Array>();
    read.mockReturnValueOnce(pending.promise);
    const opening = player.open(audio, node);
    player.pause();
    pending.resolve(bytes);
    await opening;
    expect(media.play).not.toHaveBeenCalled();
    await player.toggle();
    expect(media.play).toHaveBeenCalledOnce();
    expect(player.running()).toBe(true);
    player.clear();
  });

  it('播放被浏览器拒绝时保留当前文件，允许点播放重试', async () => {
    const { player, media, audio, node, source } = setup();
    media.play.mockRejectedValueOnce(new DOMException('Blocked', 'NotAllowedError'));
    await player.open(audio, node);
    expect(player.failed()).toBe(true);
    expect(player.running()).toBe(false);
    await player.toggle();
    expect(player.failed()).toBe(false);
    expect(player.running()).toBe(true);
    expect(source).toHaveBeenCalledOnce();
    player.clear();
  });

  it('关闭窗口后忽略被取消的播放请求结果', async () => {
    const { player, media, audio, node, release } = setup();
    const pending = Promise.withResolvers<void>();
    media.play.mockReturnValueOnce(pending.promise);
    const opening = player.open(audio, node);
    await Promise.resolve();
    expect(media.play).toHaveBeenCalledOnce();
    player.clear();
    pending.reject(new DOMException('Interrupted', 'AbortError'));
    await opening;
    expect(player.failed()).toBe(false);
    expect(player.running()).toBe(false);
    expect(release).toHaveBeenCalledOnce();
  });

  it('读取失败时保留文件名，并能重新读盘重试', async () => {
    const { player, media, audio, node, read } = setup();
    read.mockRejectedValueOnce(new Error('File missing'));
    await player.open(audio, node);
    expect(player.name()).toBe(node.name);
    expect(player.failed()).toBe(true);
    expect(media.play).not.toHaveBeenCalled();
    await player.toggle();
    expect(read).toHaveBeenCalledTimes(2);
    expect(player.running()).toBe(true);
    player.clear();
  });
});
