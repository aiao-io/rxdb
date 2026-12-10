import { TestBed } from '@angular/core/testing';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { WALLPAPERS, WALLPAPER_KEYS, wallpaperThumb } from '../shared/wallpaper-catalog';
import { FakeDom, configureServices } from '../testing/angular';
import { stubViewport } from '../testing/browser';
import { SystemState } from './system-state';
import { Toast } from './toast';
import { WallpaperService } from './wallpaper';

/** 替身 Image：不发网络请求，由用例决定何时「加载成功」或「失败」。 */
class FakeImage {
  private address = '';
  static readonly instances: FakeImage[] = [];
  decoding = '';
  naturalWidth = 3200;
  naturalHeight = 2000;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  readonly decode = vi.fn(async () => undefined);

  get currentSrc(): string {
    return this.address;
  }

  get src(): string {
    return this.address;
  }

  set src(value: string) {
    this.address = value;
    FakeImage.instances.push(this);
  }
}

/** 一次未完成的壁纸下载：记录地址与中止信号，由用例决定何时兑现或拒绝。 */
interface PendingFetch {
  readonly url: string;
  readonly signal: AbortSignal;
  resolve(): void;
  reject(reason?: unknown): void;
}

/** 替身 fetch：不发真实请求；像真实 fetch 一样在信号中止时拒绝。 */
function stubFetch(): PendingFetch[] {
  const calls: PendingFetch[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init?: { signal?: AbortSignal }) => {
      let resolve!: (value: unknown) => void;
      let reject!: (reason?: unknown) => void;
      const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
      });
      const signal = init?.signal;
      if (!signal) throw new Error('壁纸加载必须带中止信号');
      const call: PendingFetch = {
        url,
        signal,
        resolve: () => resolve({ ok: true, blob: async () => ({ url }) }),
        reject: (reason = new Error('network')) => reject(reason)
      };
      signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
      calls.push(call);
      return promise;
    })
  );
  return calls;
}

/** Node 的 `URL.createObjectURL` 要真 Blob：挂上确定性的替身，测完还原。 */
const createObjectURL = vi.fn((blob: { url: string }) => `blob:${blob.url}`);
const revokeObjectURL = vi.fn();
const ORIGINAL_URL_STATICS = { createObjectURL: URL.createObjectURL, revokeObjectURL: URL.revokeObjectURL };

let fetchCalls: PendingFetch[] = [];

const fetchFor = (url: string): PendingFetch => {
  const found = fetchCalls.find(call => call.url === url);
  if (!found) throw new Error(`没有为 ${url} 发起下载`);
  return found;
};

const imageFor = (url: string): FakeImage => {
  const found = FakeImage.instances.find(image => image.src === `blob:${url}`);
  if (!found) throw new Error(`没有为 ${url} 创建加载器`);
  return found;
};

interface Pixels {
  readonly data: number[];
  readonly context: boolean;
  readonly tainted: boolean;
}

function stubCanvas({ data, context, tainted }: Pixels) {
  const drawImage = vi.fn();
  const getImageData = vi.fn(() => {
    if (tainted) throw new Error('tainted canvas');
    return { data: Uint8ClampedArray.from(data) };
  });
  const canvas = { getContext: vi.fn(() => (context ? { drawImage, getImageData } : null)) };
  vi.stubGlobal('document', { createElement: vi.fn(() => canvas) });
  return { canvas, drawImage, getImageData };
}

const BRIGHT: Pixels = { data: [255, 255, 255, 255, 250, 250, 250, 255], context: true, tainted: false };
const DARK: Pixels = { data: [10, 10, 10, 255, 20, 20, 20, 255], context: true, tainted: false };

function setup(
  pixels: Pixels = BRIGHT,
  viewport: { width: number; height: number; dpr: number } = { width: 1440, height: 900, dpr: 2 }
) {
  FakeImage.instances.length = 0;
  createObjectURL.mockClear();
  revokeObjectURL.mockClear();
  vi.stubGlobal('Image', FakeImage);
  vi.stubGlobal('requestAnimationFrame', (callback: () => void) => setTimeout(callback, 16));
  vi.stubGlobal('devicePixelRatio', viewport.dpr);
  Object.assign(URL, { createObjectURL, revokeObjectURL });
  fetchCalls = stubFetch();
  stubViewport(viewport.width, viewport.height);
  const canvas = stubCanvas(pixels);
  const toast = { show: vi.fn() };
  const dom = configureServices([WallpaperService, SystemState, { provide: Toast, useValue: toast }]);
  return {
    wallpaper: TestBed.inject(WallpaperService),
    system: TestBed.inject(SystemState),
    toast,
    dom,
    canvas,
    fetchCalls
  };
}

/** 模拟图下载完成：fetch 兑现、blob 转成图片元素，再触发 onload 并让 decode 的回调跑完。 */
async function finishLoading(url: string): Promise<void> {
  fetchFor(url).resolve();
  await vi.advanceTimersByTimeAsync(0);
  imageFor(url).onload?.();
  await vi.advanceTimersByTimeAsync(0);
}

/** 模拟图下载失败（网络错误），让服务的失败路径跑完。 */
async function failLoading(url: string): Promise<void> {
  fetchFor(url).reject();
  await vi.advanceTimersByTimeAsync(0);
}

const live = (wallpaper: WallpaperService) => wallpaper.layers().filter(layer => layer.on());
const inkOf = (dom: FakeDom): string | undefined => dom.root.dataset['mbInk'];

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  Object.assign(URL, ORIGINAL_URL_STATICS);
});

describe('壁纸表', () => {
  it('每份本地图像与来源摘要一致，壁纸组为 lazy 按需安装', () => {
    const root = resolve(import.meta.dirname, '../../../public');
    const manifest = JSON.parse(readFileSync(resolve(root, 'wallpapers/sources.json'), 'utf8')) as {
      assets: { file: string; source: string; sha256: string; bytes: number }[];
    };
    expect(manifest.assets).toHaveLength(13);
    for (const key of WALLPAPER_KEYS) {
      const info = WALLPAPERS[key];
      for (const file of [info.url, wallpaperThumb(info), ...(info.medium ? [info.medium] : [])]) {
        expect(file).toMatch(/^wallpapers\/[a-z-]+\.webp$/);
        const entry = manifest.assets.find(item => `wallpapers/${item.file}` === file);
        expect(entry).toBeDefined();
        const bytes = readFileSync(resolve(root, file));
        expect(bytes.length).toBe(entry!.bytes);
        expect(createHash('sha256').update(bytes).digest('hex')).toBe(entry!.sha256);
        expect(entry!.source).toMatch(/^https:\/\/images\.unsplash\.com\/photo-/);
      }
    }
    const config = JSON.parse(readFileSync(resolve(root, '../ngsw-config.json'), 'utf8')) as {
      assetGroups: { name: string; installMode: string; resources: { files: string[] } }[];
    };
    expect(config.assetGroups).toContainEqual(
      expect.objectContaining({
        name: 'wallpapers',
        installMode: 'lazy',
        updateMode: 'lazy',
        resources: { files: ['/wallpapers/**'] }
      })
    );
  });
  it('六张壁纸，缩略图用同一张图的小尺寸版本', () => {
    expect(WALLPAPER_KEYS).toEqual(['tahoe', 'ridges', 'summit', 'valley', 'forest', 'night']);
    expect(wallpaperThumb(WALLPAPERS.tahoe)).toBe('wallpapers/tahoe-thumb.webp');
    expect(WALLPAPERS.tahoe.url).toBe('wallpapers/tahoe.webp');
  });
});

describe('WallpaperService 切换壁纸', () => {
  it('按铺满视口所需像素挑源图：低分屏取 1600w 小图，视网膜屏取原图；淡入后锁屏复用实际解码的地址', async () => {
    const low = setup(BRIGHT, { width: 1440, height: 900, dpr: 1 });
    low.wallpaper.set('tahoe');
    expect(low.fetchCalls.map(call => call.url)).toEqual(['wallpapers/tahoe-medium.webp']);

    const { wallpaper, fetchCalls } = setup();
    wallpaper.set('tahoe');
    expect(fetchCalls.map(call => call.url)).toEqual(['wallpapers/tahoe.webp']);
    await finishLoading(WALLPAPERS.tahoe.url);
    await vi.advanceTimersByTimeAsync(32);
    expect(wallpaper.liveImage()).toBe(`url("blob:${WALLPAPERS.tahoe.url}")`);
  });

  it('没有加载好的图时，锁屏用当前选择的壁纸地址', () => {
    const { wallpaper } = setup();
    expect(wallpaper.layers()).toEqual([]);
    expect(wallpaper.liveImage()).toBe(`url("${WALLPAPERS.ridges.url}")`);
  });

  it('set 立即记下选择，并按壁纸预设的墨色设置菜单栏；原图加载好后淡入成为当前图层', async () => {
    const { wallpaper, system, dom } = setup();
    wallpaper.set('forest');
    expect(system.wallpaper()).toBe('forest');
    expect(inkOf(dom)).toBe('light');

    await finishLoading(WALLPAPERS.forest.url);
    expect(wallpaper.layers()).toHaveLength(1);
    expect(wallpaper.layers()[0]).toMatchObject({ key: 'forest', full: true, src: `blob:${WALLPAPERS.forest.url}` });
    expect(live(wallpaper)).toEqual([]);

    await vi.advanceTimersByTimeAsync(32);
    expect(live(wallpaper)).toHaveLength(1);
    expect(wallpaper.liveImage()).toBe(`url("blob:${WALLPAPERS.forest.url}")`);
  });

  it('换壁纸后旧图层淡入完成 800ms 后移除并放掉 blob 地址，只留新的', async () => {
    const { wallpaper } = setup();
    wallpaper.set('tahoe');
    await finishLoading(WALLPAPERS.tahoe.url);
    await vi.advanceTimersByTimeAsync(900);
    expect(wallpaper.layers().map(layer => layer.key)).toEqual(['tahoe']);

    wallpaper.set('night');
    await finishLoading(WALLPAPERS.night.url);
    await vi.advanceTimersByTimeAsync(32);
    expect(wallpaper.layers().map(layer => layer.key)).toEqual(['tahoe', 'night']);
    await vi.advanceTimersByTimeAsync(800);
    expect(wallpaper.layers().map(layer => layer.key)).toEqual(['night']);
    expect(revokeObjectURL).toHaveBeenCalledWith(`blob:${WALLPAPERS.tahoe.url}`);
  });

  it('已经显示着同一张壁纸时再 set 不重复加载', async () => {
    const { wallpaper, fetchCalls } = setup();
    wallpaper.set('tahoe');
    await finishLoading(WALLPAPERS.tahoe.url);
    await vi.advanceTimersByTimeAsync(900);
    const created = fetchCalls.length;

    wallpaper.set('tahoe');
    expect(fetchCalls).toHaveLength(created);
  });

  it('慢网下 140ms 后先用缓存里的小图顶上，原图到了再接替，淡入完成后小图层被移除', async () => {
    const { wallpaper } = setup();
    wallpaper.set('summit');
    await vi.advanceTimersByTimeAsync(140);
    const thumb = wallpaperThumb(WALLPAPERS.summit);
    await finishLoading(thumb);
    expect(wallpaper.layers()).toMatchObject([{ key: 'summit', full: false, src: `blob:${thumb}` }]);

    await vi.advanceTimersByTimeAsync(32);
    await finishLoading(WALLPAPERS.summit.url);
    await vi.advanceTimersByTimeAsync(32);
    expect(wallpaper.layers().map(layer => layer.full)).toEqual([false, true]);
    await vi.advanceTimersByTimeAsync(800);
    expect(wallpaper.layers().map(layer => layer.full)).toEqual([true]);
    expect(wallpaper.liveImage()).toBe(`url("blob:${WALLPAPERS.summit.url}")`);
  });

  it('锁屏截走的图即使被新图接替也不放掉地址，下次截走时才轮到它', async () => {
    const { wallpaper } = setup();
    wallpaper.set('summit');
    await vi.advanceTimersByTimeAsync(140);
    const thumb = wallpaperThumb(WALLPAPERS.summit);
    await finishLoading(thumb);
    await vi.advanceTimersByTimeAsync(32);
    expect(wallpaper.liveImage()).toBe(`url("blob:${thumb}")`);

    await finishLoading(WALLPAPERS.summit.url);
    await vi.advanceTimersByTimeAsync(32);
    await vi.advanceTimersByTimeAsync(800);
    expect(wallpaper.layers().map(layer => layer.key)).toEqual(['summit']);
    expect(revokeObjectURL).not.toHaveBeenCalledWith(`blob:${thumb}`);

    expect(wallpaper.liveImage()).toBe(`url("blob:${WALLPAPERS.summit.url}")`);
    expect(revokeObjectURL).toHaveBeenCalledWith(`blob:${thumb}`);
  });

  it('原图在 140ms 内到了就不再请求小图；原图先到后小图晚到也不显示', async () => {
    const { wallpaper, fetchCalls } = setup();
    wallpaper.set('valley');
    await vi.advanceTimersByTimeAsync(100);
    await finishLoading(WALLPAPERS.valley.url);
    await vi.advanceTimersByTimeAsync(100);
    expect(fetchCalls.some(call => call.url === wallpaperThumb(WALLPAPERS.valley))).toBe(false);
  });

  it('新的选择会中止旧壁纸的下载，过期的加载不会覆盖新的选择', async () => {
    const { wallpaper, system, fetchCalls } = setup();
    wallpaper.set('forest');
    wallpaper.set('night');
    expect(fetchCalls.find(call => call.url === WALLPAPERS.forest.url)!.signal.aborted).toBe(true);
    await finishLoading(WALLPAPERS.night.url);
    await vi.advanceTimersByTimeAsync(900);
    expect(system.wallpaper()).toBe('night');
    expect(wallpaper.layers().map(layer => layer.key)).toEqual(['night']);
  });

  it('下载完、解码中被新选择接替的旧图：解码完成后不入列，blob 地址当场放掉', async () => {
    const { wallpaper } = setup();
    wallpaper.set('forest');
    fetchFor(WALLPAPERS.forest.url).resolve();
    await vi.advanceTimersByTimeAsync(0);
    wallpaper.set('night');
    imageFor(WALLPAPERS.forest.url).onload?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(revokeObjectURL).toHaveBeenCalledExactlyOnceWith(`blob:${WALLPAPERS.forest.url}`);
    await finishLoading(WALLPAPERS.night.url);
    await vi.advanceTimersByTimeAsync(900);
    expect(wallpaper.layers().map(layer => layer.key)).toEqual(['night']);
  });

  it('原图先到、小图晚到：小图不显示，它的 blob 地址当场放掉', async () => {
    const { wallpaper } = setup();
    wallpaper.set('valley');
    await vi.advanceTimersByTimeAsync(140);
    const thumb = wallpaperThumb(WALLPAPERS.valley);
    await finishLoading(WALLPAPERS.valley.url);
    await finishLoading(thumb);
    expect(revokeObjectURL).toHaveBeenCalledExactlyOnceWith(`blob:${thumb}`);
    expect(wallpaper.layers().map(layer => layer.full)).toEqual([true]);
  });

  it('图片解码失败按加载失败处理，并放掉 blob 地址', async () => {
    const { wallpaper, toast } = setup();
    wallpaper.set('ridges');
    fetchFor(WALLPAPERS.ridges.url).resolve();
    await vi.advanceTimersByTimeAsync(0);
    imageFor(WALLPAPERS.ridges.url).onerror?.();
    expect(revokeObjectURL).toHaveBeenCalledExactlyOnceWith(`blob:${WALLPAPERS.ridges.url}`);
    expect(toast.show).toHaveBeenCalledExactlyOnceWith('error.wallpaper.loadFailed', { name: 'Blue Ridges' });
  });

  it('被中止的下载不算失败：不提示，屏幕上也不留下旧图', async () => {
    const { wallpaper, toast } = setup();
    wallpaper.set('tahoe');
    const stale = fetchFor(WALLPAPERS.tahoe.url);
    wallpaper.set('ridges');
    expect(stale.signal.aborted).toBe(true);
    await vi.advanceTimersByTimeAsync(0);
    expect(toast.show).not.toHaveBeenCalled();

    await finishLoading(WALLPAPERS.ridges.url);
    await vi.advanceTimersByTimeAsync(900);
    expect(wallpaper.layers().map(layer => layer.key)).toEqual(['ridges']);
  });

  it('加载失败且屏幕上还没有图时提示；已经有图在显示就不打扰', async () => {
    const { wallpaper, toast } = setup();
    wallpaper.set('ridges');
    await failLoading(WALLPAPERS.ridges.url);
    expect(toast.show).toHaveBeenCalledExactlyOnceWith('error.wallpaper.loadFailed', { name: 'Blue Ridges' });

    wallpaper.set('tahoe');
    await finishLoading(WALLPAPERS.tahoe.url);
    await vi.advanceTimersByTimeAsync(40);
    wallpaper.set('forest');
    await failLoading(WALLPAPERS.forest.url);
    expect(toast.show).toHaveBeenCalledTimes(1);
  });

  it('失败的加载不会让「正在加载」永远占着：之后重新选同一张壁纸会再次加载', async () => {
    const { wallpaper, fetchCalls } = setup();
    wallpaper.set('forest');
    await failLoading(WALLPAPERS.forest.url);
    const created = fetchCalls.length;
    wallpaper.set('forest');
    expect(fetchCalls.length).toBeGreaterThan(created);
  });
});

describe('WallpaperService 菜单栏墨色', () => {
  it('显示和墨色取样共用一个原图请求', () => {
    const { wallpaper, fetchCalls } = setup();
    wallpaper.set('tahoe');
    expect(fetchCalls.filter(call => call.url === WALLPAPERS.tahoe.url)).toHaveLength(1);
  });
  it('按菜单栏下方那一条的平均亮度取样：亮图用深色字，暗图用浅色字', async () => {
    const bright = setup(BRIGHT);
    bright.wallpaper.set('forest');
    await finishLoading(WALLPAPERS.forest.url);
    expect(inkOf(bright.dom)).toBe('dark');
    expect(bright.canvas.drawImage).toHaveBeenCalledTimes(1);

    const dark = setup(DARK);
    dark.wallpaper.set('tahoe');
    await finishLoading(WALLPAPERS.tahoe.url);
    expect(inkOf(dark.dom)).toBe('light');
  });

  it('取样用的画布按宽 48 缩小，高度保持原图比例', async () => {
    const { wallpaper, canvas } = setup();
    wallpaper.set('tahoe');
    fetchFor(WALLPAPERS.tahoe.url).resolve();
    await vi.advanceTimersByTimeAsync(0);
    const probe = imageFor(WALLPAPERS.tahoe.url);
    probe.naturalWidth = 4800;
    probe.naturalHeight = 2400;
    probe.onload?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(canvas.drawImage).toHaveBeenCalledExactlyOnceWith(probe, 0, 0, 48, 24);
  });

  it('画布不可用，或图片跨域污染了画布时，保留预设的墨色', async () => {
    const noContext = setup({ ...BRIGHT, context: false });
    noContext.wallpaper.set('night');
    await finishLoading(WALLPAPERS.night.url);
    expect(inkOf(noContext.dom)).toBe('light');

    const tainted = setup({ ...BRIGHT, tainted: true });
    tainted.wallpaper.set('tahoe');
    await finishLoading(WALLPAPERS.tahoe.url);
    expect(inkOf(tainted.dom)).toBe('dark');
  });
});
