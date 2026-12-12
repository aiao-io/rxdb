import { mmss } from '../../shared/format';

/** 拼曲库时用到的专辑字段。 */
export interface AlbumFields {
  readonly id: string;
  readonly title: string;
  readonly artist: string;
  readonly year: number;
  readonly position: number;
}

/** 拼曲库时用到的歌曲字段。 */
export interface TrackFields {
  readonly title: string;
  readonly artist: string;
  readonly albumId: string;
  readonly duration: number;
}

/** 专辑页的一格：`position` 是专辑次序，也是封面号。 */
export interface AlbumRow {
  readonly title: string;
  readonly artist: string;
  readonly year: number;
  readonly position: number;
}

/** 曲库里的一行：`index` 是它在曲库里的序号，`album` 是所属专辑的次序（封面号），`haystack` 是搜索时匹配的文本。 */
export interface SongRow {
  readonly index: number;
  readonly title: string;
  readonly artist: string;
  readonly album: number;
  readonly duration: number;
  readonly detail: string;
  readonly time: string;
  readonly haystack: string;
}

/** 「歌手」页的一格：`album` 是他第一张专辑的次序，封面沿用 `art` 号（序号 + 2，错开专辑页的配色）。 */
export interface Artist {
  readonly name: string;
  readonly album: number;
  readonly art: number;
}

/** 音乐 App 用的整个曲库：专辑、歌曲与歌手。 */
export interface MusicLibrary {
  readonly albums: readonly AlbumRow[];
  readonly songs: readonly SongRow[];
  readonly artists: readonly Artist[];
}

/** 还没从库里读到任何东西时的曲库。 */
export const EMPTY_LIBRARY: MusicLibrary = { albums: [], songs: [], artists: [] };

/** 按专辑出现顺序去重后的歌手。 */
const artistsOf = (albums: readonly AlbumFields[]): Artist[] => {
  const firstAlbums = new Map<string, AlbumFields>();
  for (const album of albums) if (!firstAlbums.has(album.artist)) firstAlbums.set(album.artist, album);
  return [...firstAlbums.values()].map((album, index) => ({
    name: album.artist,
    album: album.position,
    art: index + 2
  }));
};

/**
 * 把专辑行和歌曲行拼成界面用的曲库；专辑与歌曲都保持传入的顺序。
 * 歌曲指向不存在的专辑是数据损坏，直接抛错而不是悄悄丢掉这首歌。
 */
export function buildLibrary(albums: readonly AlbumFields[], tracks: readonly TrackFields[]): MusicLibrary {
  const byId = new Map(albums.map(album => [album.id, album] as const));
  const songs = tracks.map((track, index): SongRow => {
    const album = byId.get(track.albumId);
    if (!album) throw new Error(`The song “${track.title}” belongs to an album that does not exist`);
    return {
      index,
      title: track.title,
      artist: track.artist,
      album: album.position,
      duration: track.duration,
      detail: `${track.artist} — ${album.title}`,
      time: mmss(track.duration),
      haystack: `${track.title} ${track.artist} ${album.title}`.toLowerCase()
    };
  });
  return {
    albums: albums.map(({ title, artist, year, position }) => ({ title, artist, year, position })),
    songs,
    artists: artistsOf(albums)
  };
}

/** 播放顺序的两个开关：随机、重复（整个曲库循环）。 */
export interface PlayOrder {
  readonly shuffle: boolean;
  readonly repeat: boolean;
}

/**
 * 第 `current` 首（共 `count` 首）之后接哪一首；`null` 表示到头了，停下。
 *
 * - 顺序播放：下一首；最后一首之后，重复开着回到第一首，关着停。
 * - 随机播放：从这一轮还没播过的歌（`played` 之外）里随机挑；一轮都播过了，重复开着就从其余的歌里挑开始新一轮，
 *   关着停。只有一首歌时，重复开着就再播它。
 */
export function nextSong(
  current: number,
  count: number,
  order: PlayOrder,
  played: ReadonlySet<number>,
  random: () => number = Math.random
): number | null {
  if (!count) return null;
  if (!order.shuffle) {
    if (current + 1 < count) return current + 1;
    return order.repeat ? 0 : null;
  }
  const others = Array.from({ length: count }, (_, index) => index).filter(index => index !== current);
  const fresh = others.filter(index => !played.has(index));
  const pool = fresh.length || !order.repeat ? fresh : others;
  if (pool.length) return pool[Math.floor(random() * pool.length)];
  return order.repeat ? current : null;
}

/**
 * 歌曲列表的 Tab 停靠点（roving tabindex，整个列表只占一个 Tab 位置）：选中的行，没有就是正在播的行，
 * 都不在列表里（例如被搜索筛掉）就是第一行；列表为空时没有。
 */
export function songTabStop(
  rows: readonly Pick<SongRow, 'index'>[],
  picked: number | null,
  playing: number | null
): number | null {
  const listed = (index: number | null) => index !== null && rows.some(row => row.index === index);
  if (listed(picked)) return picked;
  if (listed(playing)) return playing;
  return rows[0]?.index ?? null;
}
