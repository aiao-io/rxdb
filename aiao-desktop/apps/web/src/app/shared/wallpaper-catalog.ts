export type WallpaperKey = 'tahoe' | 'ridges' | 'summit' | 'valley' | 'forest' | 'night';

export const DEFAULT_WALLPAPER: WallpaperKey = 'ridges';

export interface WallpaperInfo {
  /** 显示名：i18n 目录 key（`shell.wallpaper.*`），界面层用 `t()` 翻译。 */
  readonly name: string;
  /** 取样前的菜单栏墨色；取样结果通常就是它，所以加载时菜单栏不会闪。 */
  readonly ink: 'dark' | 'light';
  readonly url: string;
  readonly thumbnail: string;
  readonly medium?: string;
}

export const WALLPAPERS: Readonly<Record<WallpaperKey, WallpaperInfo>> = {
  tahoe: {
    name: 'shell.wallpaper.alpineLake',
    ink: 'dark',
    url: 'wallpapers/tahoe.webp',
    medium: 'wallpapers/tahoe-medium.webp',
    thumbnail: 'wallpapers/tahoe-thumb.webp'
  },
  ridges: {
    name: 'shell.wallpaper.blueRidges',
    ink: 'dark',
    url: 'wallpapers/ridges.webp',
    thumbnail: 'wallpapers/ridges-thumb.webp'
  },
  summit: {
    name: 'shell.wallpaper.aboveClouds',
    ink: 'dark',
    url: 'wallpapers/summit.webp',
    thumbnail: 'wallpapers/summit-thumb.webp'
  },
  valley: {
    name: 'shell.wallpaper.glacierBay',
    ink: 'dark',
    url: 'wallpapers/valley.webp',
    thumbnail: 'wallpapers/valley-thumb.webp'
  },
  forest: {
    name: 'shell.wallpaper.redwoods',
    ink: 'light',
    url: 'wallpapers/forest.webp',
    thumbnail: 'wallpapers/forest-thumb.webp'
  },
  night: {
    name: 'shell.wallpaper.nightSky',
    ink: 'light',
    url: 'wallpapers/night.webp',
    thumbnail: 'wallpapers/night-thumb.webp'
  }
};

export const WALLPAPER_KEYS = Object.keys(WALLPAPERS) as WallpaperKey[];

export const isWallpaperKey = (value: unknown): value is WallpaperKey =>
  typeof value === 'string' && Object.hasOwn(WALLPAPERS, value);

/** 同一张图的小尺寸版本：设置面板也用它，所以通常已在缓存里。 */
export const wallpaperThumb = (info: WallpaperInfo): string => info.thumbnail;
