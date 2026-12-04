import { ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';

import { Preferences } from '../data/preferences';
import { configureServices } from '../testing/angular';
import {
  DESKTOP_WIDGET_DEFS,
  DesktopWidgets,
  WIDGETS_KEY,
  isWidgetIds,
  widgetInsertionIndex
} from './desktop-widgets';

interface Options {
  readonly saved?: unknown;
  readonly preferencesFail?: boolean;
}

function setup({ saved, preferencesFail = false }: Options = {}) {
  /** 库里现存的值；别的标签页改了它之后，用 `remote()` 通知。 */
  let stored = saved;
  const external = new Subject<readonly string[]>();
  const preferences = {
    ready: preferencesFail ? Promise.reject(new Error('库不可用')) : Promise.resolve(),
    external$: external.asObservable(),
    get: vi.fn((key: string, guard: (value: unknown) => boolean) => {
      const value = key === WIDGETS_KEY ? stored : undefined;
      return guard(value) ? value : undefined;
    }),
    set: vi.fn(async () => undefined)
  };
  const errors = { handleError: vi.fn() };
  configureServices([
    DesktopWidgets,
    { provide: Preferences, useValue: preferences },
    { provide: ErrorHandler, useValue: errors }
  ]);
  const remote = (next: unknown, keys: readonly string[] = [WIDGETS_KEY]): void => {
    stored = next;
    external.next(keys);
  };
  return { widgets: TestBed.inject(DesktopWidgets), preferences, errors, remote };
}

/** 等 `preferences.ready` 上登记的回调跑完。 */
const settled = (): Promise<void> => new Promise(resolve => setTimeout(resolve, 0));

const DEFAULT_IDS = ['calendar', 'weather', 'stocks'] as const;

describe('DesktopWidgets 桌面小组件', () => {
  it('无存档时三个小组件按注册表顺序显示，注册表带名称与图标', () => {
    const { widgets } = setup();
    expect(widgets.ids()).toEqual([...DEFAULT_IDS]);
    expect(widgets.list().map(def => def.id)).toEqual([...DEFAULT_IDS]);
    expect(DESKTOP_WIDGET_DEFS.map(def => def.labelKey)).toEqual([
      'apps.calendar.name',
      'apps.weather.name',
      'apps.stocks.name'
    ]);
    expect(DESKTOP_WIDGET_DEFS.map(def => def.icon)).toEqual(['app-calendar', 'app-weather', 'app-stocks']);
  });

  it('恢复存档的顺序，未知 id 被过滤、重复被去重', async () => {
    const { widgets } = setup({ saved: ['stocks', 'foo', 'calendar', 'stocks'] });
    await settled();
    expect(widgets.ids()).toEqual(['stocks', 'calendar']);
  });

  it('空数组合法（用户移除了全部小组件）', async () => {
    const { widgets } = setup({ saved: [] });
    await settled();
    expect(widgets.ids()).toEqual([]);
    expect(widgets.list()).toEqual([]);
  });

  it('存档不是字符串数组时保持默认', async () => {
    const { widgets } = setup({ saved: 'garbage' });
    await settled();
    expect(widgets.ids()).toEqual([...DEFAULT_IDS]);
  });

  it('别的标签页写入本键后重读；其他键不动', async () => {
    const { widgets, remote } = setup();
    await settled();
    remote(['weather', 'calendar']);
    expect(widgets.ids()).toEqual(['weather', 'calendar']);
    const before = widgets.ids();
    remote(['stocks'], ['other:key']);
    expect(widgets.ids()).toBe(before);
  });

  it('add 追加到末尾并写库一次；已存在时不写', async () => {
    const { widgets, preferences } = setup({ saved: ['weather', 'stocks'] });
    await settled();
    widgets.add('calendar');
    expect(widgets.ids()).toEqual(['weather', 'stocks', 'calendar']);
    expect(preferences.set).toHaveBeenCalledTimes(1);
    expect(preferences.set).toHaveBeenCalledWith(WIDGETS_KEY, ['weather', 'stocks', 'calendar']);
    widgets.add('calendar');
    expect(preferences.set).toHaveBeenCalledTimes(1);
  });

  it('remove 过滤并写库一次；不存在时不写', async () => {
    const { widgets, preferences } = setup();
    await settled();
    widgets.remove('weather');
    expect(widgets.ids()).toEqual(['calendar', 'stocks']);
    expect(preferences.set).toHaveBeenCalledTimes(1);
    expect(preferences.set).toHaveBeenCalledWith(WIDGETS_KEY, ['calendar', 'stocks']);
    widgets.remove('weather');
    expect(preferences.set).toHaveBeenCalledTimes(1);
  });

  it('move 换位与越界 clamp，全程不落库', () => {
    const { widgets, preferences } = setup();
    widgets.move('weather', 2);
    expect(widgets.ids()).toEqual(['calendar', 'stocks', 'weather']);
    widgets.move('stocks', 0);
    expect(widgets.ids()).toEqual(['stocks', 'calendar', 'weather']);
    widgets.move('weather', -5);
    expect(widgets.ids()).toEqual(['weather', 'stocks', 'calendar']);
    widgets.move('weather', 99);
    expect(widgets.ids()).toEqual(['stocks', 'calendar', 'weather']);
    expect(preferences.set).not.toHaveBeenCalled();
  });

  it('move 回到原位不产生新数组', () => {
    const { widgets } = setup();
    const before = widgets.ids();
    widgets.move('calendar', 0);
    expect(widgets.ids()).toBe(before);
  });

  it('save 把当前顺序写库一次', () => {
    const { widgets, preferences } = setup();
    widgets.save();
    expect(preferences.set).toHaveBeenCalledTimes(1);
    expect(preferences.set).toHaveBeenCalledWith(WIDGETS_KEY, [...DEFAULT_IDS]);
  });

  it('编辑模式 start/stop/toggle 流转', () => {
    const { widgets } = setup();
    expect(widgets.editing()).toBe(false);
    widgets.startEditing();
    expect(widgets.editing()).toBe(true);
    widgets.stopEditing();
    expect(widgets.editing()).toBe(false);
    widgets.toggleEditing();
    expect(widgets.editing()).toBe(true);
    widgets.toggleEditing();
    expect(widgets.editing()).toBe(false);
  });

  it('库不可用时保持默认顺序，不抛错', async () => {
    const { widgets } = setup({ preferencesFail: true });
    await settled();
    expect(widgets.ids()).toEqual([...DEFAULT_IDS]);
  });
});

describe('widgetInsertionIndex 拖拽落点', () => {
  /** 两个相邻槽位：高 100px，间隙 14px（#dwidgets 的 gap）。 */
  const rects = [
    { top: 0, bottom: 100 },
    { top: 114, bottom: 214 }
  ];

  it('指针在上方归 0，在下方归末尾', () => {
    expect(widgetInsertionIndex(50, rects)).toBe(0);
    expect(widgetInsertionIndex(250, rects)).toBe(2);
  });

  it('落在间隙时按中点规则归入相邻槽位', () => {
    expect(widgetInsertionIndex(107, rects)).toBe(1);
  });

  it('空列表归 0', () => {
    expect(widgetInsertionIndex(100, [])).toBe(0);
  });
});

describe('isWidgetIds 守卫', () => {
  it('字符串数组为真，其余为假', () => {
    expect(isWidgetIds(['a'])).toBe(true);
    expect(isWidgetIds([])).toBe(true);
    expect(isWidgetIds([1])).toBe(false);
    expect(isWidgetIds('x')).toBe(false);
    expect(isWidgetIds(null)).toBe(false);
    expect(isWidgetIds({ 0: 'a' })).toBe(false);
  });
});
