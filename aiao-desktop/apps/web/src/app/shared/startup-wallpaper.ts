import { InjectionToken, computed, signal } from '@angular/core';

import { tolerantStorage } from '../data/desktop-erase';
import { DEFAULT_WALLPAPER, WALLPAPERS, isWallpaperKey, wallpaperThumb } from './wallpaper-catalog';

const STORAGE_KEY = 'aiao-desktop:wallpaper';
const wallpaperKey = (value: unknown) => (isWallpaperKey(value) ? value : DEFAULT_WALLPAPER);

/** 保存已落库的壁纸选项，供 SQLite 尚未就绪的登录页读取。 */
export function createStartupWallpaper(source: () => Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>) {
  const storage = tolerantStorage(source);
  const current = signal(wallpaperKey(storage.getItem(STORAGE_KEY)));
  return {
    thumbnail: computed(() => wallpaperThumb(WALLPAPERS[current()])),
    remember(value: unknown): void {
      const key = wallpaperKey(value);
      current.set(key);
      if (storage.getItem(STORAGE_KEY) !== key) storage.setItem(STORAGE_KEY, key);
    }
  };
}

/** 启动壳和桌面各自引导 Angular，共用平台上的这份壁纸镜像。 */
export const STARTUP_WALLPAPER = new InjectionToken('Startup wallpaper', {
  providedIn: 'platform',
  factory: () => createStartupWallpaper(() => localStorage)
});
