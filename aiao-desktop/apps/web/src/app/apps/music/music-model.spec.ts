import { describe, expect, it } from 'vitest';

import { AlbumFields, EMPTY_LIBRARY, TrackFields, buildLibrary, nextSong, songTabStop } from './music-model';

const album = (id: string, title: string, artist: string, position: number): AlbumFields => ({
  id,
  title,
  artist,
  year: 2026,
  position
});
const track = (title: string, artist: string, albumId: string, duration: number): TrackFields => ({
  title,
  artist,
  albumId,
  duration
});

const ALBUMS = [
  album('a0', 'Neon Interiors', 'Kaida', 0),
  album('a1', 'Deep Field', 'Orbital Fold', 1),
  album('a2', 'Glass Hours', 'Kaida', 2)
];

describe('buildLibrary', () => {
  it('歌曲行带上序号、封面号、详情、时长文字和搜索文本', () => {
    const { songs } = buildLibrary(ALBUMS, [
      track('Aurora Drift', 'Kaida', 'a0', 224),
      track('Low Orbit', 'Orbital Fold', 'a1', 268)
    ]);
    expect(songs[1]).toEqual({
      index: 1,
      title: 'Low Orbit',
      artist: 'Orbital Fold',
      album: 1,
      duration: 268,
      detail: 'Orbital Fold — Deep Field',
      time: '4:28',
      haystack: 'low orbit orbital fold deep field'
    });
  });

  it('专辑与歌曲保持传入的顺序', () => {
    const library = buildLibrary(ALBUMS, [track('B', 'Kaida', 'a2', 60), track('A', 'Kaida', 'a0', 60)]);
    expect(library.albums.map(item => item.title)).toEqual(['Neon Interiors', 'Deep Field', 'Glass Hours']);
    expect(library.songs.map(item => item.title)).toEqual(['B', 'A']);
    expect(library.songs.map(item => item.album)).toEqual([2, 0]);
  });

  it('歌手按专辑出现的顺序去重，指向他第一张专辑，封面号从 2 起', () => {
    expect(buildLibrary(ALBUMS, []).artists).toEqual([
      { name: 'Kaida', album: 0, art: 2 },
      { name: 'Orbital Fold', album: 1, art: 3 }
    ]);
  });

  it('歌曲指向不存在的专辑时抛错', () => {
    expect(() => buildLibrary(ALBUMS, [track('Lost', 'Nobody', 'gone', 10)])).toThrow('Lost');
  });

  it('空库得到空曲库', () => {
    expect(buildLibrary([], [])).toEqual(EMPTY_LIBRARY);
  });
});

describe('nextSong 播放顺序', () => {
  const none = new Set<number>();
  const off = { shuffle: false, repeat: false };
  const repeat = { shuffle: false, repeat: true };

  it('顺序播放：接下一首；最后一首之后重复开着回到第一首，关着停', () => {
    expect(nextSong(0, 3, off, none)).toBe(1);
    expect(nextSong(2, 3, off, none)).toBeNull();
    expect(nextSong(2, 3, repeat, none)).toBe(0);
  });

  it('空曲库没有下一首', () => {
    expect(nextSong(0, 0, repeat, none)).toBeNull();
  });

  it('随机播放只从这一轮没播过的歌里挑', () => {
    const order = { shuffle: true, repeat: false };
    expect(nextSong(0, 4, order, new Set([0, 1]), () => 0)).toBe(2);
    expect(nextSong(0, 4, order, new Set([0, 1]), () => 0.99)).toBe(3);
  });

  it('一轮都播过了：重复关着停，开着从其余的歌里开始新一轮', () => {
    const all = new Set([0, 1, 2]);
    expect(nextSong(1, 3, { shuffle: true, repeat: false }, all, () => 0)).toBeNull();
    expect(nextSong(1, 3, { shuffle: true, repeat: true }, all, () => 0.99)).toBe(2);
  });

  it('只有一首歌：随机加重复就再播它，不重复就停', () => {
    expect(nextSong(0, 1, { shuffle: true, repeat: true }, new Set([0]))).toBe(0);
    expect(nextSong(0, 1, { shuffle: true, repeat: false }, new Set([0]))).toBeNull();
  });
});

describe('songTabStop 歌曲列表的 Tab 停靠点', () => {
  const rows = [{ index: 4 }, { index: 7 }, { index: 9 }];

  it('选中的行优先，其次正在播的行', () => {
    expect(songTabStop(rows, 9, 7)).toBe(9);
    expect(songTabStop(rows, null, 7)).toBe(7);
  });

  it('都不在列表里时是第一行，列表为空时没有', () => {
    expect(songTabStop(rows, 1, 2)).toBe(4);
    expect(songTabStop([], 1, 2)).toBeNull();
  });
});
