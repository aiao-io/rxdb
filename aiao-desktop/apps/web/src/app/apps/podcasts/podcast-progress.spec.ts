import { describe, expect, it } from 'vitest';

import { isPodcastProgress, rememberPodcastProgress, resumePosition } from './podcast-progress';

const entry = (id: string, position: number, duration = 3600) => ({ id, position, duration });

describe('播客收听进度', () => {
  it('只认听到中途的记录', () => {
    expect(isPodcastProgress([entry('a', 90)])).toBe(true);
    expect(isPodcastProgress([entry('a', 0)])).toBe(false);
    expect(isPodcastProgress([entry('a', 3600)])).toBe(false);
    expect(isPodcastProgress([{ id: 'a', position: '90', duration: 3600 }])).toBe(false);
    expect(isPodcastProgress({ id: 'a' })).toBe(false);
    expect(isPodcastProgress([null])).toBe(false);
  });

  it('新记录放到最前，同一集只留一条', () => {
    const next = rememberPodcastProgress([entry('a', 10), entry('b', 20)], entry('b', 30));
    expect(next).toEqual([entry('b', 30), entry('a', 10)]);
    expect(rememberPodcastProgress(undefined, entry('a', 5))).toEqual([entry('a', 5)]);
  });

  it('听完或还没开始的那一集删掉记录', () => {
    expect(rememberPodcastProgress([entry('a', 10), entry('b', 20)], entry('a', 3600))).toEqual([entry('b', 20)]);
    expect(rememberPodcastProgress([entry('a', 10)], entry('a', 0))).toEqual([]);
  });

  it('最多记 50 集，丢掉最早的', () => {
    const many = Array.from({ length: 50 }, (_, index) => entry(`e${index}`, 10));
    const next = rememberPodcastProgress(many, entry('new', 10));
    expect(next).toHaveLength(50);
    expect(next[0].id).toBe('new');
    expect(next.at(-1)?.id).toBe('e48');
  });

  it('接着播的位置：有记录取记录，没有从头开始', () => {
    expect(resumePosition([entry('a', 754)], 'a')).toBe(754);
    expect(resumePosition([entry('a', 754)], 'b')).toBe(0);
    expect(resumePosition(undefined, 'a')).toBe(0);
  });
});
