import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Preferences } from '../data/preferences';
import { STARTUP_WALLPAPER, createStartupWallpaper } from '../shared/startup-wallpaper';
import type { WallpaperKey } from '../shared/wallpaper-catalog';
import { configureServices } from '../testing/angular';
import { FakeMediaQuery, stubMatchMedia } from '../testing/browser';
import { SystemSettingsStore } from './system-settings';
import { SystemState } from './system-state';
import { ThemeService } from './theme';
import { WallpaperService } from './wallpaper';

const SETTINGS_KEY = 'system:settings';
const WALLPAPER_CACHE_KEY = 'aiao-desktop:wallpaper';

interface Options {
  readonly saved?: unknown;
  readonly cachedWallpaper?: string;
  readonly ready?: Promise<void>;
  readonly write?: () => Promise<void>;
}

function setup({ saved, cachedWallpaper, ready = Promise.resolve(), write = async () => undefined }: Options = {}) {
  stubMatchMedia(new FakeMediaQuery());
  /** 库里现存的设置；别的标签页改了它之后，用 `remote()` 通知。 */
  const stored = signal(saved);
  const external = new Subject<readonly string[]>();
  const preferences = {
    ready,
    external$: external.asObservable(),
    get: vi.fn((_key: string, guard: (value: unknown) => boolean) => {
      const value = stored();
      return guard(value) ? value : undefined;
    }),
    set: vi.fn(async (_key: string, value: unknown): Promise<void> => {
      await write();
      stored.set(value);
    })
  };
  const remote = (next: unknown, keys: readonly string[] = [SETTINGS_KEY]): void => {
    stored.set(next);
    external.next(keys);
  };
  const wallpaper = { set: vi.fn((key: WallpaperKey) => TestBed.inject(SystemState).wallpaper.set(key)) };
  const cache = new Map<string, string>();
  if (cachedWallpaper !== undefined) cache.set(WALLPAPER_CACHE_KEY, cachedWallpaper);
  const startupWallpaper = createStartupWallpaper(() => ({
    getItem: key => cache.get(key) ?? null,
    setItem: (key, value) => cache.set(key, value),
    removeItem: key => cache.delete(key)
  }));
  configureServices([
    SystemSettingsStore,
    SystemState,
    ThemeService,
    { provide: STARTUP_WALLPAPER, useValue: startupWallpaper },
    { provide: WallpaperService, useValue: wallpaper },
    { provide: Preferences, useValue: preferences }
  ]);
  const store = TestBed.inject(SystemSettingsStore);
  return {
    store,
    system: TestBed.inject(SystemState),
    theme: TestBed.inject(ThemeService),
    preferences,
    wallpaper,
    startupWallpaper,
    cache,
    remote
  };
}

/** 让 `preferences.ready` 上登记的恢复逻辑跑完，再让 effect 看到恢复后的状态。 */
async function settle(): Promise<void> {
  await vi.advanceTimersByTimeAsync(0);
  TestBed.tick();
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('登录壁纸缓存', () => {
  it('先用缓存，库里的设置恢复后纠正缓存并更新当前登录背景', async () => {
    const { startupWallpaper, cache } = setup({ cachedWallpaper: 'night', saved: { wallpaper: 'forest' } });
    expect(startupWallpaper.thumbnail()).toBe('wallpapers/night-thumb.webp');
    await settle();
    expect(startupWallpaper.thumbnail()).toBe('wallpapers/forest-thumb.webp');
    expect(cache.get(WALLPAPER_CACHE_KEY)).toBe('forest');
  });

  it('无效缓存用 Blue Ridges，保存或跨标签页读到新偏好后更新缓存', async () => {
    const { startupWallpaper, cache, system, remote } = setup({ cachedWallpaper: '__proto__' });
    expect(startupWallpaper.thumbnail()).toBe('wallpapers/ridges-thumb.webp');
    await settle();
    expect(cache.get(WALLPAPER_CACHE_KEY)).toBe('ridges');
    system.wallpaper.set('night');
    TestBed.tick();
    expect(cache.get(WALLPAPER_CACHE_KEY)).toBe('ridges');
    await vi.advanceTimersByTimeAsync(400);
    await settle();
    expect(cache.get(WALLPAPER_CACHE_KEY)).toBe('night');
    remote({ wallpaper: 'valley' });
    await settle();
    expect(cache.get(WALLPAPER_CACHE_KEY)).toBe('valley');
  });

  it('浏览器拒绝访问 localStorage 时仍能使用默认和已落库的选择', () => {
    const startupWallpaper = createStartupWallpaper(() => {
      throw new Error('浏览器禁用了 localStorage');
    });
    expect(startupWallpaper.thumbnail()).toBe('wallpapers/ridges-thumb.webp');
    startupWallpaper.remember('summit');
    expect(startupWallpaper.thumbnail()).toBe('wallpapers/summit-thumb.webp');
  });
});

describe('SystemSettingsStore 恢复', () => {
  it('启动时把偏好表里存的设置逐项恢复到系统状态', async () => {
    const { system, wallpaper } = setup({
      saved: {
        appearance: 'dark',
        accent: 'blue',
        highlight: 'red',
        sidebarIcons: 'large',
        scrollbars: 'always',
        volume: 0.2,
        muted: true,
        brightness: 0.5,
        wifi: false,
        bluetooth: false,
        dockSize: 70,
        dockMag: 1.8,
        dockMagOn: false,
        wallpaper: 'forest',
        safariFavs: true
      }
    });
    await settle();
    expect(system.appearance()).toBe('dark');
    expect(system.theme()).toBe('dark');
    expect(system.accent()).toBe('blue');
    expect(system.highlight()).toBe('red');
    expect(system.sidebarIcons()).toBe('large');
    expect(system.scrollbars()).toBe('always');
    expect(system.volume()).toBe(0.2);
    expect(system.brightness()).toBe(0.5);
    expect(system.wifi()).toBe(false);
    expect(system.bluetooth()).toBe(false);
    expect(system.dockSize()).toBe(70);
    expect(system.dockMag()).toBe(1.8);
    expect(system.dockMagOn()).toBe(false);
    expect(system.safariFavs()).toBe(true);
    expect(wallpaper.set).toHaveBeenCalledExactlyOnceWith('forest');
  });

  it('逐个字段校验类型：旧库缺字段或值不合法时保持默认，不影响其他字段', async () => {
    const { system, wallpaper } = setup({
      saved: { accent: 'neon', volume: 'loud', wifi: 'yes', brightness: Number.NaN, wallpaper: 'moon', dockSize: 64 }
    });
    await settle();
    expect(system.accent()).toBe('multi');
    expect(system.volume()).toBe(0.65);
    expect(system.wifi()).toBe(true);
    expect(system.brightness()).toBe(0.92);
    expect(wallpaper.set).not.toHaveBeenCalled();
    expect(system.dockSize()).toBe(64);
  });

  it('偏好表里还没有设置时保持默认；值与当前相同时不重复应用', async () => {
    const first = setup();
    await settle();
    expect(first.system.appearance()).toBe('light');
    expect(first.system.wallpaper()).toBe('ridges');

    const same = setup({ saved: { appearance: 'light', wallpaper: 'ridges' } });
    const setAppearance = vi.spyOn(same.theme, 'setAppearance');
    await settle();
    expect(setAppearance).not.toHaveBeenCalled();
    expect(same.wallpaper.set).not.toHaveBeenCalled();
  });

  it('偏好库不可用时既不恢复也不写回，也不抛未处理的拒绝', async () => {
    const { system, preferences } = setup({ ready: Promise.reject(new Error('库不可用')) });
    await settle();
    system.accent.set('red');
    TestBed.tick();
    vi.advanceTimersByTime(1000);
    expect(preferences.set).not.toHaveBeenCalled();
  });
});

describe('SystemSettingsStore 库读完之前用户做的改动', () => {
  /** 一个由用例决定何时读完的偏好库。 */
  function lateSetup(saved?: unknown) {
    let release!: () => void;
    const ready = new Promise<void>(resolve => (release = resolve));
    return { ...setup({ saved, ready }), release };
  }

  it('全新的库：用户在库读完之前切了深色，读完之后写进库（不会因为恢复什么也没改而永远不写）', async () => {
    const { system, theme, preferences, release } = lateSetup();
    theme.setAppearance('dark');
    TestBed.tick();
    release();
    await settle();
    expect(system.appearance()).toBe('dark');

    await vi.advanceTimersByTimeAsync(400);
    expect(preferences.set).toHaveBeenCalledTimes(1);
    expect(preferences.set.mock.calls[0][1]).toMatchObject({ appearance: 'dark' });
  });

  it('库里已有旧设置：用户改过的字段保留用户的值，没改过的字段照常恢复，合并后写回', async () => {
    const { system, theme, preferences, release } = lateSetup({ appearance: 'light', accent: 'blue', volume: 0.2 });
    theme.setAppearance('dark');
    TestBed.tick();
    release();
    await settle();
    expect(system.appearance()).toBe('dark');
    expect(system.accent()).toBe('blue');
    expect(system.volume()).toBe(0.2);

    await vi.advanceTimersByTimeAsync(400);
    expect(preferences.set).toHaveBeenCalledTimes(1);
    expect(preferences.set.mock.calls[0][1]).toMatchObject({ appearance: 'dark', accent: 'blue', volume: 0.2 });
  });

  it('库读完之前什么也没改：恢复之后不写库（全新的库没有要写的东西）', async () => {
    const { release, preferences, system } = lateSetup();
    release();
    await settle();
    await vi.advanceTimersByTimeAsync(1000);
    expect(system.appearance()).toBe('light');
    expect(preferences.set).not.toHaveBeenCalled();
  });
});

describe('SystemSettingsStore 写回', () => {
  it('恢复之后有改动就防抖 400ms 写回整份设置', async () => {
    const { system, preferences } = setup();
    await settle();
    system.accent.set('green');
    TestBed.tick();
    vi.advanceTimersByTime(399);
    expect(preferences.set).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);

    expect(preferences.set).toHaveBeenCalledTimes(1);
    const [key, snapshot] = preferences.set.mock.calls[0] as unknown as [string, Record<string, unknown>];
    expect(key).toBe(SETTINGS_KEY);
    expect(snapshot).toMatchObject({ accent: 'green', appearance: 'light', volume: 0.65, wallpaper: 'ridges' });
    expect(Object.keys(snapshot)).toHaveLength(27);
  });

  it('拖滑块时只在停手后写一次，写的是最后的值', async () => {
    const { system, preferences } = setup();
    await settle();
    for (const value of [0.1, 0.3, 0.7]) {
      system.setVolume(value);
      TestBed.tick();
      vi.advanceTimersByTime(200);
    }
    expect(preferences.set).not.toHaveBeenCalled();
    vi.advanceTimersByTime(200);
    expect(preferences.set).toHaveBeenCalledTimes(1);
    expect(preferences.set.mock.calls[0][1]).toMatchObject({ volume: 0.7 });
  });

  it('宿主销毁时取消尚未写出的定时器', async () => {
    const { system, preferences } = setup();
    await settle();
    system.dockSize.set(80);
    TestBed.tick();
    TestBed.resetTestingModule();
    vi.advanceTimersByTime(1000);
    expect(preferences.set).not.toHaveBeenCalled();
  });

  it('写回失败保留本地选择，显式重试将同一份设置持久化', async () => {
    const write = vi.fn().mockRejectedValueOnce(new Error('磁盘满了')).mockResolvedValue(undefined);
    const { store, system, preferences, remote } = setup({ write });
    await settle();
    system.wifiName.set('CoffeeHouse Guest');
    TestBed.tick();
    await vi.advanceTimersByTimeAsync(400);
    expect(store.saveFailed()).toBe(true);
    remote({ wifiName: 'Prasen 5G' });
    expect(system.wifiName()).toBe('CoffeeHouse Guest');
    store.retry();
    await vi.advanceTimersByTimeAsync(400);
    expect(store.saveFailed()).toBe(false);
    expect(preferences.set).toHaveBeenCalledTimes(2);
    expect(preferences.set.mock.calls[1][1]).toMatchObject({ wifiName: 'CoffeeHouse Guest' });
  });

  it('写入途中改回默认值，完成后仍按最终选择写回', async () => {
    const first = Promise.withResolvers<void>();
    const write = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValue(undefined);
    const { system, preferences } = setup({ write });
    await settle();
    system.bluetooth.set(false);
    TestBed.tick();
    await vi.advanceTimersByTimeAsync(400);
    system.bluetooth.set(true);
    TestBed.tick();
    first.resolve();
    await vi.advanceTimersByTimeAsync(401);
    expect(preferences.set.mock.calls.map(([, value]) => value)).toEqual([
      expect.objectContaining({ bluetooth: false }),
      expect.objectContaining({ bluetooth: true })
    ]);
  });
});

describe('SystemSettingsStore 多标签页（ADESK-US-105）', () => {
  it('别的标签页切了深色外观和音量：这边采用库里的现状，而且不再把同样的内容写回去', async () => {
    const { system, preferences, remote } = setup();
    await settle();
    /* 先做一次本地改动并写出：得到一份完整的设置，写出之后才能采用别的标签页的。 */
    system.accent.set('green');
    TestBed.tick();
    await vi.advanceTimersByTimeAsync(400);
    const defaults = preferences.set.mock.calls[0][1] as Record<string, unknown>;
    preferences.set.mockClear();

    remote({ ...defaults, appearance: 'dark', volume: 0.3 });
    TestBed.tick();
    expect(system.appearance()).toBe('dark');
    expect(system.theme()).toBe('dark');
    expect(system.volume()).toBe(0.3);
    await vi.advanceTimersByTimeAsync(1000);
    expect(preferences.set).not.toHaveBeenCalled();
  });

  it('别的键变了不动设置；启动恢复还没做时收到变更也不动', async () => {
    const { system, remote } = setup({ ready: new Promise(() => undefined) });
    remote({ appearance: 'dark' });
    expect(system.appearance()).toBe('light');

    const ready = setup();
    await settle();
    ready.remote({ appearance: 'dark' }, ['dock:layout']);
    expect(ready.system.appearance()).toBe('light');
  });

  it('本标签页还有没写出的改动时不采用别的标签页的：自己写出之后才是最后一次提交', async () => {
    const { system, preferences, remote } = setup();
    await settle();
    system.accent.set('green');
    TestBed.tick();

    remote({ appearance: 'dark', accent: 'red' });
    expect(system.appearance()).toBe('light');
    expect(system.accent()).toBe('green');
    await vi.advanceTimersByTimeAsync(400);
    expect(preferences.set).toHaveBeenCalledTimes(1);
    expect(preferences.set.mock.calls[0][1]).toMatchObject({ accent: 'green', appearance: 'light' });
  });

  it('自己的改动写出之后再收到别的标签页的变更，照常采用', async () => {
    const { system, preferences, remote } = setup();
    await settle();
    system.accent.set('green');
    TestBed.tick();
    await vi.advanceTimersByTimeAsync(400);
    expect(preferences.set).toHaveBeenCalledTimes(1);

    remote({ appearance: 'dark', accent: 'green' });
    TestBed.tick();
    expect(system.appearance()).toBe('dark');
  });

  it('改了又改回去：与库里一样，不再写库', async () => {
    const { system, preferences } = setup();
    await settle();
    system.accent.set('green');
    TestBed.tick();
    await vi.advanceTimersByTimeAsync(400);
    expect(preferences.set).toHaveBeenCalledTimes(1);

    system.accent.set('red');
    TestBed.tick();
    system.accent.set('green');
    TestBed.tick();
    await vi.advanceTimersByTimeAsync(1000);
    expect(preferences.set).toHaveBeenCalledTimes(1);
  });

  it('启动恢复之后快照与库里一致（库里的设置是完整的）就不写回', async () => {
    const full = {
      appearance: 'dark',
      accent: 'blue',
      highlight: 'red',
      sidebarIcons: 'large',
      scrollbars: 'always',
      volume: 0.2,
      muted: true,
      brightness: 0.5,
      wifi: false,
      wifiName: 'Prasen 5G',
      bluetooth: false,
      dockSize: 70,
      dockMag: 1.8,
      dockMagOn: false,
      wallpaper: 'tahoe',
      safariFavs: true,
      dockPosition: 'bottom',
      dockAutoHide: false,
      minimizeEffect: 'genie',
      dockAnimateOpen: true,
      dockShowIndicators: true,
      alertSound: 'boop',
      uiSounds: true,
      autoBrightness: true,
      trueTone: true,
      optimisedCharging: true,
      lowPowerMode: 'never'
    };
    const { preferences, system } = setup({ saved: full });
    await settle();
    expect(system.wallpaper()).toBe('tahoe');
    await vi.advanceTimersByTimeAsync(1000);
    expect(preferences.set).not.toHaveBeenCalled();
  });
});
