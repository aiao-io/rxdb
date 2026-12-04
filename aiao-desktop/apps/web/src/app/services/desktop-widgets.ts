import { ErrorHandler, Service, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Preferences } from '../data/preferences';

export type DesktopWidgetId = 'calendar' | 'weather' | 'stocks';

export interface DesktopWidgetDef {
  readonly id: DesktopWidgetId;
  readonly labelKey: string;
  readonly icon: string;
}

/** 桌面小组件注册表；顺序即默认顺序（ADESK-US-216）。 */
export const DESKTOP_WIDGET_DEFS: readonly DesktopWidgetDef[] = [
  { id: 'calendar', labelKey: 'apps.calendar.name', icon: 'app-calendar' },
  { id: 'weather', labelKey: 'apps.weather.name', icon: 'app-weather' },
  { id: 'stocks', labelKey: 'apps.stocks.name', icon: 'app-stocks' }
];

export const DEFAULT_WIDGET_IDS: readonly DesktopWidgetId[] = DESKTOP_WIDGET_DEFS.map(def => def.id);

/** 小组件可见性与顺序的偏好键（值：注册表 id 数组）。 */
export const WIDGETS_KEY = 'desktop:widgets';

export const isWidgetIds = (value: unknown): value is readonly string[] =>
  Array.isArray(value) && value.every(entry => typeof entry === 'string');

/**
 * 拖拽落点：数「中心 y 在指针上方」的槽位数（`rects` 不含被拖项）。
 * 中点规则让 14px 的 flex 间隙天然归入相邻槽位，返回 0..rects.length。
 */
export function widgetInsertionIndex(
  y: number,
  rects: readonly { top: number; bottom: number }[]
): number {
  return rects.filter(rect => (rect.top + rect.bottom) / 2 < y).length;
}

/** 桌面上显示哪些小组件、按什么顺序，以及编辑模式；配置存本地偏好并跨标签页同步。 */
@Service({ autoProvided: false })
export class DesktopWidgets {
  private readonly preferences = inject(Preferences);
  private readonly errors = inject(ErrorHandler);

  readonly editing = signal(false);
  readonly ids = signal<readonly DesktopWidgetId[]>(DEFAULT_WIDGET_IDS);
  readonly list = computed(() =>
    this.ids().flatMap(id => {
      const def = DESKTOP_WIDGET_DEFS.find(entry => entry.id === id);
      return def ? [def] : [];
    })
  );

  constructor() {
    this.preferences.ready.then(
      () => this.restore(),
      () => undefined
    );
    /* 别的标签页改了小组件配置，这边跟着换（ADESK-US-105 模式）。 */
    this.preferences.external$.pipe(takeUntilDestroyed()).subscribe(keys => {
      if (keys.includes(WIDGETS_KEY)) this.restore();
    });
  }

  /** 加回末尾；已存在时不写库。 */
  add(id: DesktopWidgetId): void {
    if (this.ids().includes(id)) return;
    this.ids.update(ids => [...ids, id]);
    this.save();
  }

  /** 移除；不存在时不写库。 */
  remove(id: DesktopWidgetId): void {
    const next = this.ids().filter(entry => entry !== id);
    if (next.length === this.ids().length) return;
    this.ids.set(next);
    this.save();
  }

  /** 实时换位（拖拽与键盘 ↑/↓ 共用），只改 signal 不落库；落定后调用 {@link save}。 */
  move(id: DesktopWidgetId, toIndex: number): void {
    const ids = [...this.ids()];
    const from = ids.indexOf(id);
    if (from < 0) return;
    ids.splice(from, 1);
    const at = Math.max(0, Math.min(toIndex, ids.length));
    ids.splice(at, 0, id);
    if (ids.every((entry, index) => entry === this.ids()[index])) return;
    this.ids.set(ids);
  }

  /** 把当前顺序写库一次。 */
  save(): void {
    void this.preferences.set(WIDGETS_KEY, [...this.ids()]).catch((error: unknown) => this.errors.handleError(error));
  }

  startEditing(): void {
    this.editing.set(true);
  }

  stopEditing(): void {
    this.editing.set(false);
  }

  toggleEditing(): void {
    this.editing.update(value => !value);
  }

  private restore(): void {
    const saved = this.preferences.get(WIDGETS_KEY, isWidgetIds);
    if (!saved) return;
    this.ids.set(
      [...new Set(saved.filter(id => DESKTOP_WIDGET_DEFS.some(def => def.id === id)))] as readonly DesktopWidgetId[]
    );
  }
}
