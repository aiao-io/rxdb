import { describe, expect, it } from 'vitest';
import { FEATURED_EPISODE, PODCASTS, PODCAST_EPISODES, searchPodcasts } from './podcast-catalog';

const ids = (query: string) => searchPodcasts(query).map(({ episode }) => episode.id);

describe('播客演示目录', () => {
  it('节目与单集有可追溯的官方 HTTPS 来源', () => {
    expect(PODCASTS).toHaveLength(4);
    expect(PODCAST_EPISODES).toHaveLength(202);
    expect(new Set(PODCAST_EPISODES.map(({ episode }) => episode.id)).size).toBe(202);
    for (const show of PODCASTS) {
      for (const url of [show.site, show.feed, show.artwork]) expect(new URL(url).protocol).toBe('https:');
    }
    for (const { episode } of PODCAST_EPISODES) {
      if (episode.audio) expect(new URL(episode.audio).protocol).toBe('https:');
      expect(new URL(episode.site).protocol).toBe('https:');
      expect(episode.seconds).toBeGreaterThan(0);
    }
  });

  it('收录完整的 Anyway.FM RSS，桌面内播放使用可跨域的公开音频', () => {
    const entries = searchPodcasts('Anyway.FM');
    expect(entries).toHaveLength(196);
    expect(entries[0].episode.id).toBe('anyway-195');
    expect(FEATURED_EPISODE).toEqual(entries[0]);
    expect(entries.filter(({ episode }) => episode.audio)).toHaveLength(15);
    expect(entries.find(({ episode }) => episode.id === 'anyway-1')?.episode).toMatchObject({
      site: 'https://anyway.fm/japan-street-visual-elements/'
    });
  });

  it('按单集、节目和创作者搜索，忽略大小写与首尾空格', () => {
    expect(ids('  WEBB ')).toEqual(['gravity-webb']);
    expect(ids('声东击西')).toEqual(['etw-412', 'etw-411']);
    expect(ids('NASA')).toEqual(['gravity-webb', 'gravity-diamonds']);
    expect(ids('no such podcast')).toEqual([]);
    expect(ids(' ')).toHaveLength(202);
  });
});
