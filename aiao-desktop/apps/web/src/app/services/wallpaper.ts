import { I18N } from '@aiao/rxdb-i18n-angular';
import { DOCUMENT } from '@angular/common';
import { Service, WritableSignal, inject, signal } from '@angular/core';

import { WALLPAPERS, type WallpaperKey, wallpaperThumb } from '../shared/wallpaper-catalog';
import { SystemState } from './system-state';
import { Toast } from './toast';

/** `medium` 源图的宽度档位：铺满视口所需的设备像素不超过它就用小图，超过才取原图。 */
const MEDIUM_WIDTH = 1600;

export interface WallpaperLayer {
  readonly id: number;
  readonly key: WallpaperKey;
  readonly src: string;
  readonly full: boolean;
  readonly on: WritableSignal<boolean>;
}

/** 桌面图片的加载与淡入：每次切换领一张票，过期的加载不会覆盖新的选择。 */
@Service({ autoProvided: false })
export class WallpaperService {
  private readonly system = inject(SystemState);
  private readonly toast = inject(Toast);
  private readonly root = inject(DOCUMENT).documentElement;
  /* 有 i18n 运行时就用它翻译墙纸显示名；没有 provider 时按目录 key 原样显示。 */
  private readonly i18n = inject(I18N, { optional: true }) ?? undefined;

  private readonly layersState = signal<readonly WallpaperLayer[]>([]);
  private gen = 0;
  private seq = 0;
  private want: WallpaperKey | null = null;
  private keep: WallpaperLayer | null = null;
  /** 还没下载完的请求：换选择时中止，旧票的下载不再浪费流量。 */
  private readonly inflight = new Set<AbortController>();

  /** 锁屏截走的那张：它还在被引用时不能放掉 blob 地址，下一次取走时才轮到它。 */
  private shared: WallpaperLayer | null = null;

  readonly layers = this.layersState.asReadonly();

  set(key: WallpaperKey): void {
    const info = WALLPAPERS[key];
    const current = this.layersState().find(layer => layer.on() && layer.full);
    this.system.wallpaper.set(key);
    if (this.want === key && current?.key === key) return;
    this.want = key;
    const ticket = ++this.gen;
    /* 旧选择还没下载完的部分不再需要：中止请求，只留新票的加载。 */
    for (const controller of this.inflight) controller.abort();
    this.inflight.clear();
    this.root.dataset['mbInk'] = info.ink;

    let done = false;
    this.load(
      info.url,
      image => {
        done = true;
        if (ticket !== this.gen) return false;
        this.sampleInk(image);
        return this.paint(ticket, key, image.currentSrc, true);
      },
      () => {
        done = true;
        if (ticket === this.gen && !this.layersState().some(layer => layer.on()))
          this.toast.show('error.wallpaper.loadFailed', { name: this.i18n ? this.i18n.t(info.name) : info.name });
      },
      info.medium
    );
    /* 原图先跑 140ms；慢网下先用缓存里的小图顶上，模糊总比空白强。 */
    setTimeout(() => {
      if (done || ticket !== this.gen) return;
      const thumb = wallpaperThumb(info);
      this.load(thumb, image => !done && this.paint(ticket, key, image.currentSrc, false));
    }, 140);
  }

  /** 锁屏沿用桌面此刻显示的图片（最上层可见的那张），包括程序化渐变的兜底。 */
  liveImage(): string {
    const live = [...this.layersState()].reverse().find(layer => layer.on());
    const previous = this.shared;
    if (live) this.shared = live;
    if (previous && previous !== live && !this.layersState().includes(previous)) this.discard(previous);
    return `url("${live?.src ?? WALLPAPERS[this.system.wallpaper()].url}")`;
  }

  /** 把加载好的图入列成新图层；票已过期时不入列，返回 `false`（调用方据此放掉地址）。 */
  private paint(ticket: number, key: WallpaperKey, src: string, full: boolean): boolean {
    if (ticket !== this.gen) return false;
    const layer: WallpaperLayer = { id: ++this.seq, key, src, full, on: signal(false) };
    this.layersState.update(layers => [...layers, layer]);
    this.keep = layer;
    requestAnimationFrame(() => requestAnimationFrame(() => this.reveal(layer)));
    return true;
  }

  /* 按当时的 keep 收尾，而不是按闭包：淡入结束时同一张图的高清版可能已经接替。 */
  private reveal(layer: WallpaperLayer): void {
    if (this.keep !== layer) {
      this.drop(layer);
      return;
    }
    layer.on.set(true);
    setTimeout(() => {
      const stale = this.layersState().filter(item => item !== this.keep);
      for (const item of stale) this.discard(item);
      this.layersState.update(layers => layers.filter(item => item === this.keep));
    }, 800);
  }

  private drop(layer: WallpaperLayer): void {
    this.layersState.update(layers => layers.filter(item => item !== layer));
    this.discard(layer);
  }

  /** 图层用完后放掉它的 blob 地址，避免切换壁纸慢慢堆积内存；锁屏还截着的除外。 */
  private discard(layer: WallpaperLayer): void {
    if (layer === this.shared || !layer.src.startsWith('blob:')) return;
    URL.revokeObjectURL(layer.src);
  }

  /**
   * 下载一张壁纸并解码。用 `fetch` 而不是 `Image.src`，因为换选择时才能经中止信号真正取消旧请求
   * （`Image` 的加载停不下来）；下载完把字节转成 blob 地址再交给 `Image` 解码，展示与取样用的还是同一个元素。
   * 带 `medium` 时按铺满视口所需的设备像素挑小图或原图，与 `<img srcset>` 的选择一致。
   * blob 地址归入列的图层所有（{@link discard} 放掉）：`ok` 返回 `false`（票过期、原图已经到了，图没有入列）
   * 或解码失败时，这里当场放掉，免得快速切换时每次漏掉一整张图。
   */
  private load(
    src: string,
    ok: (image: HTMLImageElement) => boolean,
    fail: () => void = () => undefined,
    medium?: string
  ): void {
    const chosen = medium ? this.pickVariant(src, medium) : src;
    const controller = new AbortController();
    this.inflight.add(controller);
    void fetch(chosen, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.blob();
      })
      .then(blob => {
        if (!controller.signal.aborted) this.decode(URL.createObjectURL(blob), ok, fail);
      })
      .catch(() => {
        /* 中止是换选择，不是加载失败：不提示。 */
        if (!controller.signal.aborted) fail();
      })
      .finally(() => this.inflight.delete(controller));
  }

  /** 把下载好的 blob 地址交给 `Image` 解码；图没有被采用或解码失败时放掉地址（中止停不下已经开始的解码）。 */
  private decode(address: string, ok: (image: HTMLImageElement) => boolean, fail: () => void): void {
    const image = new Image();
    const ready = () => {
      if (!ok(image)) URL.revokeObjectURL(address);
    };
    image.decoding = 'async';
    image.onerror = () => {
      URL.revokeObjectURL(address);
      fail();
    };
    image.onload = () => {
      void image.decode().then(ready, ready);
    };
    image.src = address;
  }

  /** 按铺满视口所需的设备像素挑源图：1600w 小图够用就取小图，视网膜屏取原图。 */
  private pickVariant(src: string, medium: string): string {
    const needed = Math.max(innerWidth, innerHeight * 1.5) * (devicePixelRatio || 1);
    return needed <= MEDIUM_WIDTH ? medium : src;
  }

  /* AppKit 按菜单栏下方的像素挑墨色：把图缩小，平均菜单栏覆盖那一条的亮度。 */
  private sampleInk(probe: HTMLImageElement): void {
    const width = 48;
    const height = Math.max(2, Math.round((48 * probe.naturalHeight) / probe.naturalWidth));
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return;
    context.drawImage(probe, 0, 0, width, height);
    const rows = Math.max(1, Math.round(height * (26 / innerHeight)));
    try {
      const data = context.getImageData(0, 0, width, rows).data;
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) sum += data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;
      this.root.dataset['mbInk'] = sum / (data.length / 4) / 255 > 0.55 ? 'dark' : 'light';
    } catch {
      /* 跨域污染时保留静态墨色。 */
    }
  }
}
