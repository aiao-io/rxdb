import { describe, expect, it, vi } from 'vitest';
import { FEATURED_EPISODE } from './podcast-catalog';
import { PodcastPlayback, isPodcastRate, podcastTime } from './podcast-playback';

function setup() {
  const media = {
    src: '',
    currentTime: 0,
    duration: Number.NaN,
    paused: true,
    playbackRate: 1,
    error: null as { code: number } | null,
    load: vi.fn(),
    play: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
    pause: vi.fn(),
    removeAttribute: vi.fn()
  };
  const audio = media as unknown as HTMLAudioElement;
  const player = new PodcastPlayback();
  const episode = {
    title: 'Podcast episode',
    url: 'https://example.test/episode.mp3',
    local: false as const,
    entry: FEATURED_EPISODE
  };
  return { audio, media, player, episode };
}

describe('播客播放', () => {
  it('按用户操作切换来源、播放与暂停', async () => {
    const { audio, media, player, episode } = setup();
    player.open(audio, episode, true);
    expect(media.src).toBe(episode.url);
    expect(media.play).toHaveBeenCalledOnce();
    expect(player.phase()).toBe('loading');
    await Promise.resolve();
    expect(player.phase()).toBe('playing');
    player.toggle();
    expect(media.pause).toHaveBeenCalledOnce();
    expect(player.phase()).toBe('paused');
    player.toggle();
    expect(media.play).toHaveBeenCalledTimes(2);
  });

  it('本机音频等待用户播放，替换与关闭时回收对象 URL', () => {
    const { audio, media, player, episode } = setup();
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    try {
      player.open(audio, { title: 'A.wav', url: 'blob:a', local: true }, false);
      expect(media.play).not.toHaveBeenCalled();
      player.open(audio, episode, false);
      expect(revoke).toHaveBeenCalledWith('blob:a');
      player.open(audio, { title: 'B.wav', url: 'blob:b', local: true }, false);
      player.clear();
      expect(revoke).toHaveBeenCalledWith('blob:b');
      expect(media.removeAttribute).toHaveBeenCalledWith('src');
      expect(media.load).toHaveBeenCalledOnce();
      expect(player.track()).toBeNull();
    } finally {
      revoke.mockRestore();
    }
  });

  it('忽略切换来源前的失败，当前来源失败后可重试', async () => {
    const { audio, media, player, episode } = setup();
    const oldRequest = Promise.withResolvers<void>();
    media.play.mockImplementationOnce(() => oldRequest.promise);
    player.open(audio, episode, true);
    player.open(audio, { ...episode, url: 'https://example.test/next.mp3' }, true);
    oldRequest.reject(new Error('old source'));
    await oldRequest.promise.catch(() => undefined);
    expect(player.phase()).toBe('playing');
    media.error = { code: 4 };
    player.failed();
    expect(player.phase()).toBe('failed');
    media.play.mockRejectedValueOnce(new Error('still unavailable'));
    player.toggle();
    expect(media.load).toHaveBeenCalledOnce();
    await Promise.resolve();
    expect(player.phase()).toBe('failed');
  });

  it('进度限制在媒体时长内，并跟随播放速度与结束事件', () => {
    const { audio, media, player, episode } = setup();
    player.open(audio, episode, false);
    player.seek(30);
    expect(media.currentTime).toBe(0);
    media.duration = 67;
    player.sync();
    player.seek(100);
    expect(media.currentTime).toBe(67);
    expect(player.position()).toBe(67);
    player.seek(-2);
    expect(media.currentTime).toBe(0);
    player.cycleRate();
    expect(media.playbackRate).toBe(1.25);
    player.ended();
    expect(player.phase()).toBe('paused');
    expect(podcastTime(0)).toBe('0:00');
    expect(podcastTime(67)).toBe('1:07');
    expect(podcastTime(3661)).toBe('1:01:01');
  });

  it('从上次听到的地方接着播，倍速沿用已设置的档位', () => {
    const { audio, media, player, episode } = setup();
    player.rate.set(1.5);
    player.open(audio, episode, false, 754);
    expect(media.currentTime).toBe(754);
    expect(player.position()).toBe(754);
    expect(media.playbackRate).toBe(1.5);
  });

  it('只记在线单集且已知时长的进度', () => {
    const { audio, media, player, episode } = setup();
    player.open(audio, episode, false);
    expect(player.progress()).toBeNull();
    media.duration = 3600;
    media.currentTime = 90;
    player.sync();
    expect(player.progress()).toEqual({ id: episode.entry.episode.id, position: 90, duration: 3600 });
    player.open(audio, { title: 'A.wav', url: 'blob:a', local: true }, false);
    player.sync();
    expect(player.progress()).toBeNull();
  });

  it('只接受播放器支持的倍速档位', () => {
    expect(isPodcastRate(1.25)).toBe(true);
    expect(isPodcastRate(3)).toBe(false);
    expect(isPodcastRate('2')).toBe(false);
  });
});
