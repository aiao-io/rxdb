import { describe, expect, it, vi } from 'vitest';

import { isMenuKey } from '../services/focus-order';
import { HoverOpen, nextIndex, submenuPlacement } from './menu-interaction';

const key = (init: Partial<KeyboardEvent>) => init as KeyboardEvent;

describe('isMenuKey 键盘弹出上下文菜单的按键', () => {
  it('Menu 键与 Shift+F10 是，单独的 F10 与别的键不是', () => {
    expect(isMenuKey(key({ key: 'ContextMenu' }))).toBe(true);
    expect(isMenuKey(key({ key: 'F10', shiftKey: true }))).toBe(true);
    expect(isMenuKey(key({ key: 'F10', shiftKey: false }))).toBe(false);
    expect(isMenuKey(key({ key: 'Enter' }))).toBe(false);
  });
});

describe('nextIndex 菜单里方向键的去向', () => {
  it('向下、向上在可用项里循环', () => {
    expect(nextIndex('ArrowDown', 0, 3)).toBe(1);
    expect(nextIndex('ArrowDown', 2, 3)).toBe(0);
    expect(nextIndex('ArrowUp', 1, 3)).toBe(0);
    expect(nextIndex('ArrowUp', 0, 3)).toBe(2);
  });

  it('Home 去第一项，End 去最后一项', () => {
    expect(nextIndex('Home', 2, 4)).toBe(0);
    expect(nextIndex('End', 0, 4)).toBe(3);
  });

  it('焦点不在任何项上时：向下去第一项，向上去最后一项', () => {
    expect(nextIndex('ArrowDown', -1, 3)).toBe(0);
    expect(nextIndex('ArrowUp', -1, 3)).toBe(2);
  });

  it('不是导航键返回 null，由调用方放行', () => {
    expect(nextIndex('a', 0, 3)).toBeNull();
    expect(nextIndex('Enter', 1, 3)).toBeNull();
  });
});

describe('submenuPlacement 子菜单展开位置', () => {
  const host = { clientWidth: 200, top: 100 };
  const viewport = { width: 1440, height: 900 };

  it('默认贴在展开项右侧，与项的下沿对齐', () => {
    expect(
      submenuPlacement(host, { offsetLeft: 10, offsetTop: 30, offsetWidth: 180, right: 300 }, 100, viewport)
    ).toEqual({ left: 186, right: null, top: 25 });
  });

  it('右边放不下时改为向左展开，右边缘与项的左边缘对齐', () => {
    expect(
      submenuPlacement(host, { offsetLeft: 10, offsetTop: 30, offsetWidth: 180, right: 1380 }, 100, viewport)
    ).toEqual({ left: null, right: 186, top: 25 });
  });

  it('靠近屏幕底部时向上夹住，不展开到视口外', () => {
    expect(
      submenuPlacement(host, { offsetLeft: 10, offsetTop: 850, offsetWidth: 180, right: 300 }, 100, viewport)
    ).toMatchObject({ top: 692 });
  });

  it('靠近顶部时不出现负的 top', () => {
    expect(
      submenuPlacement(host, { offsetLeft: 10, offsetTop: 0, offsetWidth: 180, right: 300 }, 100, viewport)
    ).toMatchObject({ top: 0 });
  });
});

describe('HoverOpen 子菜单悬停时序', () => {
  const parent = { id: 'parent', label: 'Open With' };
  const row = { connected: true } as unknown as HTMLElement;

  it('悬停子菜单项片刻后才展开，展开时带上项与行元素', () => {
    vi.useFakeTimers();
    try {
      const open = vi.fn();
      const gate = new HoverOpen(open);
      gate.enter(parent, row);
      expect(open).not.toHaveBeenCalled();
      vi.advanceTimersByTime(180);
      expect(open).toHaveBeenCalledExactlyOnceWith(parent, row);
    } finally {
      vi.useRealTimers();
    }
  });

  it('延迟结束前指针离开该行就不展开', () => {
    vi.useFakeTimers();
    try {
      const open = vi.fn();
      const gate = new HoverOpen(open);
      gate.enter(parent, row);
      gate.leave(parent);
      vi.advanceTimersByTime(500);
      expect(open).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it('悬停下一行取消上一行未展开的悬停，只展开最后停住的行', () => {
    vi.useFakeTimers();
    try {
      const open = vi.fn();
      const gate = new HoverOpen(open);
      const other = { id: 'other', label: 'Open With' };
      const otherRow = { connected: true } as unknown as HTMLElement;
      gate.enter(parent, row);
      gate.enter(other, otherRow);
      vi.advanceTimersByTime(180);
      expect(open).toHaveBeenCalledExactlyOnceWith(other, otherRow);
    } finally {
      vi.useRealTimers();
    }
  });

  it('离开别行不影响当前等待的这一行，cancel 总是取消未决展开', () => {
    vi.useFakeTimers();
    try {
      const open = vi.fn();
      const gate = new HoverOpen(open);
      gate.enter(parent, row);
      gate.leave({ id: 'unrelated', label: 'Open With' });
      vi.advanceTimersByTime(180);
      expect(open).toHaveBeenCalledTimes(1);
      gate.enter(parent, row);
      gate.cancel();
      vi.advanceTimersByTime(500);
      expect(open).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
});
