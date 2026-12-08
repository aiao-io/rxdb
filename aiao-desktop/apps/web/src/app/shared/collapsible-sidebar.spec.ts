import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { PointerSample } from '@ui-sdk/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { configureServices } from '../testing/angular';
import { CollapsibleSidebar } from './collapsible-sidebar';

vi.mock('@ui-sdk/core', () => ({ bindDrag: vi.fn(() => () => undefined) }));

import { bindDrag } from '@ui-sdk/core';

const bindDragMock = vi.mocked(bindDrag);

/** 构造一个带注入上下文的侧栏，宽 1000、内容至少 400，初宽 200。 */
function build(layoutWidth = 1000, minContentWidth = 400, initialWidth = 200) {
  const width = signal(layoutWidth);
  let sidebar!: CollapsibleSidebar;
  TestBed.runInInjectionContext(() => {
    sidebar = new CollapsibleSidebar(width, minContentWidth, initialWidth);
  });
  return { sidebar, width };
}

/** 一次主键按下：记下 bindDrag 收到的回调，供用例驱动指针移动与抬起。 */
function press(
  sidebar: CollapsibleSidebar,
  atX = 100
): { onMove: (sample: PointerSample) => void; onEnd: (event: PointerEvent, canceled: boolean) => void } {
  const event = {
    button: 0,
    clientX: atX,
    preventDefault: vi.fn(),
    currentTarget: { focus: vi.fn() }
  } as unknown as PointerEvent;
  sidebar.drag(event);
  const last = bindDragMock.mock.calls.at(-1);
  expect(last).toBeDefined();
  return last![2];
}

const sample = (x: number): PointerSample =>
  ({ x, y: 0, movementX: 0, movementY: 0, locked: false, event: {} as PointerEvent }) as PointerSample;

const up = (): PointerEvent => ({}) as PointerEvent;

describe('CollapsibleSidebar（Finder 式可收起侧栏）', () => {
  beforeEach(() => {
    bindDragMock.mockClear();
    configureServices([]);
  });

  it('初宽默认 200，可见；maxWidth 是布局宽减去内容最小宽，且不低于 132', () => {
    const { sidebar } = build();
    expect(sidebar.width()).toBe(200);
    expect(sidebar.visible()).toBe(true);
    expect(sidebar.maxWidth()).toBe(600);

    const narrow = build(500, 400, 200);
    expect(narrow.sidebar.maxWidth()).toBe(132);
    expect(narrow.sidebar.width()).toBe(132);
  });

  it('toggle 收起后恢复上次宽度', () => {
    const { sidebar } = build();
    sidebar.toggle();
    expect(sidebar.width()).toBe(0);
    expect(sidebar.visible()).toBe(false);
    sidebar.toggle();
    expect(sidebar.width()).toBe(200);
  });

  it('拖动实时更新宽度，抬起提交', () => {
    const { sidebar } = build();
    const drag = press(sidebar, 100);
    drag.onMove(sample(160));
    expect(sidebar.width()).toBe(260);
    drag.onEnd(up(), false);
    expect(sidebar.width()).toBe(260);
    expect(sidebar.visible()).toBe(true);
  });

  it('拖动取消（浏览器接管）时还原按下时的宽度', () => {
    const { sidebar } = build();
    const drag = press(sidebar, 100);
    drag.onMove(sample(160));
    expect(sidebar.width()).toBe(260);
    drag.onEnd(up(), true);
    expect(sidebar.width()).toBe(200);
  });

  it('宽度被 maxWidth 夹住', () => {
    const { sidebar } = build();
    const drag = press(sidebar, 100);
    drag.onMove(sample(10_000));
    expect(sidebar.width()).toBe(600);
    drag.onEnd(up(), false);
    expect(sidebar.width()).toBe(600);
  });

  it('拖到最小宽以下 24px 内收起，越过后回到最小宽', () => {
    const { sidebar } = build();
    const drag = press(sidebar, 100);
    drag.onMove(sample(100 + 132 - 200 - 23));
    expect(sidebar.width()).toBe(132);
    drag.onMove(sample(100 + 132 - 200 - 24));
    expect(sidebar.width()).toBe(0);
    drag.onMove(sample(100 + 132 - 200));
    expect(sidebar.width()).toBe(132);
    drag.onEnd(up(), false);
    expect(sidebar.width()).toBe(132);
  });

  it('从收起状态拖出：24px 内保持收起，越过即展开到最小宽', () => {
    const { sidebar } = build();
    sidebar.toggle();
    expect(sidebar.width()).toBe(0);
    const drag = press(sidebar, 0);
    drag.onMove(sample(24));
    expect(sidebar.width()).toBe(0);
    drag.onMove(sample(25));
    expect(sidebar.width()).toBe(132);
    drag.onMove(sample(175));
    expect(sidebar.width()).toBe(175);
    drag.onEnd(up(), false);
    expect(sidebar.width()).toBe(175);
    expect(sidebar.visible()).toBe(true);
  });

  it('收起再拖开时记下的宽度用于下次 toggle 恢复', () => {
    const { sidebar } = build();
    const drag = press(sidebar, 100);
    drag.onMove(sample(160));
    drag.onEnd(up(), false);
    sidebar.toggle();
    sidebar.toggle();
    expect(sidebar.width()).toBe(260);
  });

  it('键盘：方向键步进 16、Home 收起、End 到最大、Enter 切换', () => {
    const { sidebar } = build();
    const key = (name: string): KeyboardEvent => ({ key: name, preventDefault: vi.fn() }) as unknown as KeyboardEvent;

    sidebar.key(key('ArrowLeft'));
    expect(sidebar.width()).toBe(184);
    sidebar.key(key('ArrowRight'));
    expect(sidebar.width()).toBe(200);
    sidebar.key(key('Home'));
    expect(sidebar.width()).toBe(0);
    sidebar.key(key('ArrowRight'));
    expect(sidebar.width()).toBe(132);
    sidebar.key(key('End'));
    expect(sidebar.width()).toBe(600);
    sidebar.key(key('Enter'));
    expect(sidebar.width()).toBe(0);
    sidebar.key(key('Enter'));
    expect(sidebar.width()).toBe(600);
  });

  it('键盘：未处理的键不改宽度也不 preventDefault', () => {
    const { sidebar } = build();
    const event = { key: 'PageDown', preventDefault: vi.fn() } as unknown as KeyboardEvent;
    sidebar.key(event);
    expect(sidebar.width()).toBe(200);
    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  it('只接受主键拖动；正在拖动时忽略新的按下', () => {
    const { sidebar } = build();
    const right = {
      button: 2,
      clientX: 100,
      preventDefault: vi.fn(),
      currentTarget: { focus: vi.fn() }
    } as unknown as PointerEvent;
    sidebar.drag(right);
    expect(bindDragMock).not.toHaveBeenCalled();

    press(sidebar, 100);
    press(sidebar, 110);
    expect(bindDragMock).toHaveBeenCalledTimes(1);
  });

  it('布局变窄后 maxWidth 随之收紧，已提交宽度只在下一次拖动时被夹住', () => {
    const { sidebar, width } = build(1000, 400, 200);
    const drag = press(sidebar, 100);
    drag.onMove(sample(160));
    drag.onEnd(up(), false);
    expect(sidebar.width()).toBe(260);

    width.set(500);
    expect(sidebar.maxWidth()).toBe(132);
    expect(sidebar.width()).toBe(132);

    const next = press(sidebar, 100);
    next.onMove(sample(300));
    expect(sidebar.width()).toBe(132);
    next.onEnd(up(), false);
  });
});
