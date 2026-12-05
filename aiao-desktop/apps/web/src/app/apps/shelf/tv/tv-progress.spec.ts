import { describe, expect, it } from 'vitest';
import { isTvProgress, rememberTvProgress } from './tv-progress';

const bunny = { id: 'big-buck-bunny', position: 120, duration: 634 };
const steel = { id: 'tears-of-steel', position: 80, duration: 734 };

describe('TV 继续观看', () => {
  it('从偏好里接受未播放完的有限时间点', () => {
    expect(isTvProgress([bunny, steel])).toBe(true);
    for (const bad of [null, [{}], [{ ...bunny, position: -1 }], [{ ...bunny, duration: Infinity }]]) {
      expect(isTvProgress(bad)).toBe(false);
    }
  });

  it('重播某一部影片时刷新它的进度和顺序', () => {
    const newer = { ...bunny, position: 121 };
    expect(rememberTvProgress([steel, bunny], newer)).toEqual([newer, steel]);
  });

  it('影片播放完毕时从续播列表移除它', () => {
    expect(rememberTvProgress([bunny, steel], { ...bunny, position: bunny.duration })).toEqual([steel]);
  });
});
