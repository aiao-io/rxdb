import type { DiskPath } from '../../../disk/disk-path';
import type { SHELF_EN } from '../../../i18n/shelf-catalog';

export interface TvChannel {
  readonly id: string;
  readonly kind: 'film' | 'live';
  readonly name: string;
  readonly url: string;
}

export interface TvFilm extends TvChannel {
  readonly kind: 'film';
  readonly poster: string;
  readonly genre: keyof typeof SHELF_EN;
  readonly summary: keyof typeof SHELF_EN;
  readonly year: string;
}

export const TV_FILMS = [
  {
    id: 'big-buck-bunny',
    kind: 'film',
    name: 'Big Buck Bunny',
    url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    poster: 'media/tv/big-buck-bunny.webp',
    genre: 'tv.animation',
    summary: 'tv.bunnySummary',
    year: '2008'
  },
  {
    id: 'tears-of-steel',
    kind: 'film',
    name: 'Tears of Steel',
    url: 'https://test-streams.mux.dev/tos_ismc/main.m3u8',
    poster: 'media/tv/tears-of-steel.webp',
    genre: 'tv.scifi',
    summary: 'tv.steelSummary',
    year: '2012'
  },
  {
    id: 'sintel',
    kind: 'film',
    name: 'Sintel',
    url: 'https://d2zihajmogu5jn.cloudfront.net/sintel/master.m3u8',
    poster: 'media/tv/sintel.webp',
    genre: 'tv.animation',
    summary: 'tv.sintelSummary',
    year: '2010'
  }
] as const satisfies readonly TvFilm[];

export const TV_LIVE = [
  {
    id: 'nhk',
    kind: 'live',
    name: 'NHK WORLD-JAPAN',
    mark: 'NHK',
    url: 'https://media-osa.hls.nhkworld.jp/hls/w/live/master.m3u8'
  },
  {
    id: 'france24',
    kind: 'live',
    name: 'France 24 Español',
    mark: '24',
    url: 'https://live.france24.com/hls/live/2037220-b/F24_ES_HI_HLS/master_5000.m3u8'
  },
  {
    id: 'aljazeera',
    kind: 'live',
    name: 'Al Jazeera English',
    mark: 'AJ',
    url: 'https://live-hls-apps-aje-fa.getaj.net/AJE/index.m3u8'
  }
] as const satisfies readonly (TvChannel & { mark: string })[];

export interface TvLocalFile {
  readonly name: string;
  readonly path: DiskPath;
}

export type TvSelection =
  | { readonly kind: 'stream'; readonly channel: TvChannel; readonly position: number }
  | { readonly kind: 'file'; readonly file: TvLocalFile };
