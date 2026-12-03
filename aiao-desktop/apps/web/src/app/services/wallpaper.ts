import { I18N } from '@aiao/rxdb-i18n-angular';
import { DOCUMENT } from '@angular/common';
import { Service, WritableSignal, inject, signal } from '@angular/core';

import { SystemState, WallpaperKey } from './system-state';
import { Toast } from './toast';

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

/** 同一张图的小尺寸版本：设置面板也用它，所以通常已在缓存里。 */
export const wallpaperThumb = (info: WallpaperInfo): string => info.thumbnail;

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

  readonly layers = this.layersState.asReadonly();

  set(key: WallpaperKey): void {
    const info = WALLPAPERS[key];
    const current = this.layersState().find(layer => layer.on() && layer.full);
    this.system.wallpaper.set(key);
    if (this.want === key && current?.key === key) return;
    this.want = key;
    const ticket = ++this.gen;
    this.root.dataset['mbInk'] = info.ink;

    let done = false;
    this.load(
      info.url,
      image => {
        done = true;
        if (ticket !== this.gen) return;
        this.sampleInk(image);
        this.paint(ticket, key, image.currentSrc, true);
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
      this.load(thumb, () => {
        if (!done) this.paint(ticket, key, thumb, false);
      });
    }, 140);
  }

  /** 锁屏沿用桌面当前显示的图片，包括程序化渐变的兜底。 */
  liveImage(): string {
    const live = this.layersState().find(layer => layer.on());
    return `url("${live?.src ?? WALLPAPERS[this.system.wallpaper()].url}")`;
  }

  private paint(ticket: number, key: WallpaperKey, src: string, full: boolean): void {
    if (ticket !== this.gen) return;
    const layer: WallpaperLayer = { id: ++this.seq, key, src, full, on: signal(false) };
    this.layersState.update(layers => [...layers, layer]);
    this.keep = layer;
    requestAnimationFrame(() => requestAnimationFrame(() => this.reveal(layer)));
  }

  /* 按当时的 keep 收尾，而不是按闭包：淡入结束时同一张图的高清版可能已经接替。 */
  private reveal(layer: WallpaperLayer): void {
    if (this.keep !== layer) {
      this.drop(layer);
      return;
    }
    layer.on.set(true);
    setTimeout(() => this.layersState.update(layers => layers.filter(item => item === this.keep)), 800);
  }

  private drop(layer: WallpaperLayer): void {
    this.layersState.update(layers => layers.filter(item => item !== layer));
  }

  private load(
    src: string,
    ok: (image: HTMLImageElement) => void,
    fail: () => void = () => undefined,
    medium?: string
  ): void {
    const image = new Image();
    image.decoding = 'async';
    image.onerror = fail;
    image.onload = () => {
      const ready = () => ok(image);
      void image.decode().then(ready, ready);
    };
    if (medium) {
      image.sizes = 'max(100vw, 150vh)';
      image.srcset = `${medium} 1600w, ${src} 3200w`;
    }
    image.src = src;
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
