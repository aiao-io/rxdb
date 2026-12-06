import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { cancelPendingTouchContextMenu, watchTouchContextMenu } from './touch-context-menu';

function pointer(type: string, values: Partial<PointerEvent> = {}): PointerEvent {
  return Object.assign(new Event(type, { cancelable: true }), {
    pointerType: 'touch',
    pointerId: 4,
    isPrimary: true,
    button: 0,
    clientX: 80,
    clientY: 160,
    detail: 1,
    ...values
  }) as PointerEvent;
}

function setup() {
  const document = new EventTarget();
  const target = { ownerDocument: document, isConnected: true } as unknown as HTMLElement;
  const start = pointer('pointerdown');
  Object.defineProperty(start, 'target', { value: target });
  const show = vi.fn();
  const stop = watchTouchContextMenu(start, target, show);
  return { document, show, stop, target };
}

describe('触屏上下文菜单', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('按满 500ms 后在原目标打开一次，等待期间拦住浏览器菜单', () => {
    const { document, show, target } = setup();
    vi.advanceTimersByTime(499);
    expect(show).not.toHaveBeenCalled();
    const nativeMenu = pointer('contextmenu', { button: 2 });
    expect(document.dispatchEvent(nativeMenu)).toBe(false);
    vi.advanceTimersByTime(1);
    expect(show).toHaveBeenCalledExactlyOnceWith({
      kind: 'touch',
      target,
      currentTarget: target,
      clientX: 80,
      clientY: 160
    });
    vi.advanceTimersByTime(1000);
    expect(show).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['抬手', () => pointer('pointerup')],
    ['移动到拖动阈值', () => pointer('pointermove', { clientX: 90 })],
    ['取消', () => pointer('pointercancel')],
    ['失去指针捕获', () => pointer('lostpointercapture')],
    ['加入第二根手指', () => pointer('pointerdown', { pointerId: 5, isPrimary: false })],
    ['滚动', () => new Event('scroll')],
    ['拖动', () => new Event('dragstart')]
  ])('识别前%s取消长按', (_name, event) => {
    const { document, show } = setup();
    document.dispatchEvent(event());
    vi.advanceTimersByTime(500);
    expect(show).not.toHaveBeenCalled();
    expect(document.dispatchEvent(pointer('click'))).toBe(true);
  });

  it('组件在达到长按移动阈值前开始拖动时，取消待定的长按', () => {
    const { document, show, target } = setup();
    document.dispatchEvent(pointer('pointermove', { clientX: 83 }));
    cancelPendingTouchContextMenu(target.ownerDocument);
    vi.advanceTimersByTime(500);
    expect(show).not.toHaveBeenCalled();
  });

  it('触发后阻止该手势的移动、松手点击和重复菜单', () => {
    const { document, show } = setup();
    document.dispatchEvent(pointer('pointermove', { clientX: 85, clientY: 164 }));
    vi.advanceTimersByTime(500);
    expect(document.dispatchEvent(pointer('pointermove', { clientX: 110 }))).toBe(false);
    document.dispatchEvent(pointer('pointerup', { clientX: 110 }));
    expect(document.dispatchEvent(pointer('click', { clientX: 110 }))).toBe(false);
    expect(document.dispatchEvent(pointer('contextmenu', { clientX: 110, button: 2 }))).toBe(false);
    expect(show).toHaveBeenCalledTimes(1);
  });

  it('键盘点击、其他指针和新一轮触摸可继续操作', () => {
    const { document } = setup();
    vi.advanceTimersByTime(500);
    document.dispatchEvent(pointer('pointerup'));
    expect(document.dispatchEvent(pointer('click', { pointerType: '', pointerId: -1, detail: 0 }))).toBe(true);
    expect(document.dispatchEvent(pointer('click', { pointerId: 5 }))).toBe(true);
    document.dispatchEvent(pointer('pointerdown', { pointerId: 6 }));
    expect(document.dispatchEvent(pointer('click', { pointerId: 6 }))).toBe(true);
  });

  it('识别没有 PointerEvent 元数据的延迟点击，过期后放行', () => {
    const { document } = setup();
    vi.advanceTimersByTime(500);
    document.dispatchEvent(pointer('pointerup'));
    const legacyClick = () =>
      Object.assign(new Event('click', { cancelable: true }), { clientX: 81, clientY: 160, detail: 1 });
    vi.advanceTimersByTime(300);
    expect(document.dispatchEvent(legacyClick())).toBe(false);
    vi.advanceTimersByTime(200);
    expect(document.dispatchEvent(legacyClick())).toBe(true);
  });

  it('拆除目标时清理监听和计时', () => {
    const { document, show, stop } = setup();
    stop();
    vi.advanceTimersByTime(500);
    expect(show).not.toHaveBeenCalled();
    expect(document.dispatchEvent(pointer('contextmenu'))).toBe(true);
  });
});
