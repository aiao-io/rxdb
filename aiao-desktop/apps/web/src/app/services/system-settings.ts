import { DestroyRef, Service, computed, effect, inject, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

import { Preferences } from '../data/preferences';
import { STARTUP_WALLPAPER } from '../shared/startup-wallpaper';
import { type WallpaperKey, isWallpaperKey } from '../shared/wallpaper-catalog';
import { SystemState } from './system-state';
import { ThemeService } from './theme';
import { WallpaperService } from './wallpaper';

/** 系统设置存成偏好表里的一行 JSON。 */
const SETTINGS_KEY = 'system:settings';
/** 拖滑块时只在停手后写一次。 */
const SAVE_DELAY = 400;

/** 提示音的可选项（经典 macOS 系统音；没有真实播放，只存用户的选择）。 */
export const ALERT_SOUNDS = [
  'boop',
  'basso',
  'blow',
  'bottle',
  'frog',
  'funk',
  'glass',
  'hero',
  'morse',
  'ping',
  'pop',
  'purr',
  'sosumi',
  'submarine',
  'tink'
] as const;
/** 提示音选择。 */
export type AlertSoundKey = (typeof ALERT_SOUNDS)[number];
/** 低电量模式：从不 / 一直 / 仅用电池时。 */
export type LowPowerMode = 'never' | 'always' | 'battery';

type Settings = Readonly<Record<string, unknown>>;

interface SettingField {
  readonly key: string;
  read(): unknown;
  valid(value: unknown): boolean;
  apply(value: unknown): void;
}

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';
const oneOf =
  (...options: readonly string[]) =>
  (value: unknown): boolean =>
    typeof value === 'string' && options.includes(value);

const isSettings = (value: unknown): value is Settings => typeof value === 'object' && value !== null;

/** `baseline` 与这一刻的快照一样：快照里每个字段的值都相同（多出来的未知字段不管）。 */
const sameSettings = (baseline: Settings, snapshot: Settings): boolean =>
  Object.entries(snapshot).every(([key, value]) => Object.is(baseline[key], value));

/**
 * 系统设置的持久化：外观、强调色、侧栏图标、滚动条、音量、亮度、Wi-Fi、蓝牙、
 * Dock（尺寸、放大、位置、自动隐藏、动画与指示点）、提示音与界面音效、自动亮度/True Tone、优化充电、
 * 壁纸与 Safari 收藏栏。启动时从本地库恢复（逐个字段校验类型，旧库少字段也能读），之后有改动就防抖写回。
 *
 * 库读完之前用户已经改过的字段（不等于构造时的默认值）保留用户的值，库里的旧值不能盖掉它，恢复完成后一并写回——
 * 否则用户在启动后立刻改的设置（例如马上切深色）会因为「恢复什么也没改」而永远不写库，刷新就丢了。
 *
 * 设置跨标签页共享（ADESK-US-105）：别的标签页写了设置，这里在同步时限内采用它（后提交的写入生效）；
 * 采用之后快照与库里一样，不会再写回去。本标签页自己还有没写出的改动时不采用——它写出之后才是最后一次提交。
 */
@Service({ autoProvided: false })
export class SystemSettingsStore {
  private readonly system = inject(SystemState);
  private readonly theme = inject(ThemeService);
  private readonly wallpaper = inject(WallpaperService);
  private readonly startupWallpaper = inject(STARTUP_WALLPAPER);
  private readonly preferences = inject(Preferences);
  private readonly lifecycle = inject(DestroyRef);
  private writing = false;
  /** 启动恢复做完了；是 signal，所以恢复完成本身也会让写回的 effect 再看一遍（补写恢复之前的改动）。 */
  private readonly restored = signal(false);
  /** 有改动正在等防抖、尚未写出。 */
  private pending = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** 字段清单与构造时的默认值在构造函数里取：那时公共信号都已初始化，清单才能抓到它们。 */
  private readonly fields: readonly SettingField[];
  private readonly defaults: Settings;

  readonly saveFailed = signal(false);

  /** 提示音选择（无播放，只存选择）。 */
  readonly alertSound = signal<AlertSoundKey>('boop');
  /** 界面音效（无音效，只存开关）。 */
  readonly uiSounds = signal(true);
  /** 自动亮度。 */
  readonly autoBrightness = signal(true);
  /** 原彩显示。 */
  readonly trueTone = signal(true);
  /** 优化电池充电。 */
  readonly optimisedCharging = signal(true);
  /** 低电量模式（无真实功耗影响，只存选择）。 */
  readonly lowPowerMode = signal<LowPowerMode>('never');

  constructor() {
    this.fields = this.describeFields();
    this.defaults = this.snapshot();
    effect(() => {
      const snapshot = this.snapshot();
      if (this.restored()) untracked(() => this.schedule(snapshot));
    });
    const savedWallpaper = computed(() => this.preferences.get(SETTINGS_KEY, isSettings)?.['wallpaper']);
    effect(() => {
      if (this.restored()) this.startupWallpaper.remember(savedWallpaper());
    });
    /* 库不可用时恢复与写回都不做：原因由 DesktopData.problem 与阻断界面说明，这里再报一次只会让每个服务各抛一次同样的错。 */
    this.preferences.ready.then(
      () => this.restore(),
      () => undefined
    );
    this.preferences.external$
      .pipe(
        filter(keys => keys.includes(SETTINGS_KEY)),
        takeUntilDestroyed()
      )
      .subscribe(() => this.adoptRemote());
    this.lifecycle.onDestroy(() => clearTimeout(this.timer));
  }

  retry(): void {
    if (this.saveFailed()) this.schedule(this.snapshot());
  }

  /** 别的标签页写了设置：恢复到库里的现状。启动恢复还没做、或本标签页有没写出的改动时不动。 */
  private adoptRemote(): void {
    if (this.restored() && !this.pending) this.restore();
  }

  private restore(): void {
    const starting = !this.restored();
    const saved = this.preferences.get(SETTINGS_KEY, isSettings);
    for (const field of this.fields) {
      /* 启动恢复：库读完之前用户已经改过的字段保留用户的值，库里的旧值不能盖掉它；它们在恢复之后写回。 */
      if (starting && !Object.is(field.read(), this.defaults[field.key])) continue;
      const value = saved?.[field.key];
      if (field.valid(value) && value !== field.read()) field.apply(value);
    }
    this.restored.set(true);
  }

  private snapshot(): Settings {
    return Object.fromEntries(this.fields.map(field => [field.key, field.read()]));
  }

  private schedule(snapshot: Settings): void {
    if (this.writing || this.lifecycle.destroyed) return;
    clearTimeout(this.timer);
    /* 与库里一样就不必写：刚从库里恢复、刚采用了别的标签页的设置、改了又改回去、或库里还没有设置而用户什么也没改（基线是默认值）。 */
    const baseline = this.preferences.get(SETTINGS_KEY, isSettings) ?? this.defaults;
    this.pending = !sameSettings(baseline, snapshot);
    this.saveFailed.set(false);
    if (this.pending) this.timer = setTimeout(() => void this.save(snapshot), SAVE_DELAY);
  }

  private async save(snapshot: Settings): Promise<void> {
    this.writing = true;
    try {
      await this.preferences.set(SETTINGS_KEY, snapshot);
      this.pending = false;
    } catch {
      this.saveFailed.set(true);
    } finally {
      this.writing = false;
    }
    const current = this.snapshot();
    if (!sameSettings(current, snapshot)) this.schedule(current);
  }

  private describeFields(): readonly SettingField[] {
    const system = this.system;
    const plain = <T>(key: string, signal: { (): T; set(value: T): void }, valid: (value: unknown) => boolean) => ({
      key,
      read: () => signal(),
      valid,
      apply: (value: unknown) => signal.set(value as T)
    });
    return [
      {
        key: 'appearance',
        read: () => system.appearance(),
        valid: oneOf('light', 'dark', 'auto'),
        apply: value => this.theme.setAppearance(value as 'light' | 'dark' | 'auto')
      },
      plain(
        'accent',
        system.accent,
        oneOf('multi', 'blue', 'purple', 'pink', 'red', 'orange', 'yellow', 'green', 'graphite')
      ),
      plain(
        'highlight',
        system.highlight,
        oneOf('accent', 'blue', 'purple', 'pink', 'red', 'orange', 'yellow', 'green', 'graphite')
      ),
      plain('sidebarIcons', system.sidebarIcons, oneOf('small', 'medium', 'large')),
      plain('scrollbars', system.scrollbars, oneOf('auto', 'scrolling', 'always')),
      {
        key: 'volume',
        read: () => system.volume(),
        valid: isNumber,
        apply: value => system.setVolume(value as number)
      },
      plain('muted', system.muted, isBoolean),
      {
        key: 'brightness',
        read: () => system.brightness(),
        valid: isNumber,
        apply: value => system.setBrightness(value as number)
      },
      plain('wifi', system.wifi, isBoolean),
      plain('wifiName', system.wifiName, value => typeof value === 'string' && value.length > 0),
      plain('bluetooth', system.bluetooth, isBoolean),
      plain('dockSize', system.dockSize, isNumber),
      plain('dockMag', system.dockMag, isNumber),
      plain('dockMagOn', system.dockMagOn, isBoolean),
      plain('dockPosition', system.dockPosition, oneOf('bottom', 'left', 'right')),
      plain('dockAutoHide', system.dockAutoHide, isBoolean),
      plain('minimizeEffect', system.minimizeEffect, oneOf('genie', 'scale')),
      plain('dockAnimateOpen', system.dockAnimateOpen, isBoolean),
      plain('dockShowIndicators', system.dockShowIndicators, isBoolean),
      {
        key: 'wallpaper',
        read: () => system.wallpaper(),
        valid: isWallpaperKey,
        apply: value => this.wallpaper.set(value as WallpaperKey)
      },
      plain('safariFavs', system.safariFavs, isBoolean),
      plain('alertSound', this.alertSound, oneOf(...ALERT_SOUNDS)),
      plain('uiSounds', this.uiSounds, isBoolean),
      plain('autoBrightness', this.autoBrightness, isBoolean),
      plain('trueTone', this.trueTone, isBoolean),
      plain('optimisedCharging', this.optimisedCharging, isBoolean),
      plain('lowPowerMode', this.lowPowerMode, oneOf('never', 'always', 'battery'))
    ];
  }
}
