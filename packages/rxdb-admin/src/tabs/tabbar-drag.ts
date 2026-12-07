import type { PreferencesStore } from '../preferences/store.js';
import type { TabItem } from './tabs-ops.js';
import type { TabsStore } from './tabs-store.js';

const REORDERING = 'data-reordering';
const PLACEHOLDER = 'data-reorder-placeholder';
const OFFSET = '--admin-tab-offset';

interface TabPosition {
  readonly element: HTMLLIElement;
  readonly width: number;
  readonly center: number;
}

interface DragSession {
  readonly tabs: readonly TabItem[];
  readonly positions: readonly TabPosition[];
  readonly from: number;
  readonly direction: number;
  readonly gap: number;
  to: number | null;
}

function destination(drag: DragSession, x: number): number {
  const { tabs, positions, from, direction } = drag;
  const { pinned } = tabs[from];
  let to = from;
  for (const [index, { center }] of positions.entries()) {
    if (tabs[index].pinned !== pinned) continue;
    const distance = (x - center) * direction;
    if (index < from && distance <= 0) return index;
    if (index > from && distance >= 0) to = index;
  }
  return to;
}

function offset(drag: DragSession, index: number, to: number): number {
  const { from, positions, direction, gap } = drag;
  if (from === to || index < Math.min(from, to) || index > Math.max(from, to)) return 0;
  const step = Math.sign(to - from) * direction;
  const source = positions[from];
  if (index !== from) return -step * (source.width + gap);
  const target = positions[to];
  return target.center - source.center + (step * (target.width - source.width)) / 2;
}

/**
 * 给页签列表绑定拖放排序。预览只移动 DOM 中的占位和相邻页签，放下时提交到存储。
 * @param list - 直接包含 `.admin-tab` 的列表，顺序与存储一致。
 * @param tabs - 页签存储。
 * @param preferences - 外壳偏好，控制是否允许排序。
 * @returns 解绑侦听器并清理预览的函数。
 */
export function bindTabbarDrag(list: HTMLUListElement, tabs: TabsStore, preferences: PreferencesStore): () => void {
  let drag: DragSession | null = null;
  const origin = (): number => list.getBoundingClientRect().left - list.scrollLeft;

  const cancel = (): void => {
    if (drag === null) return;
    list.removeAttribute(REORDERING);
    drag.positions[drag.from].element.removeAttribute(PLACEHOLDER);
    for (const { element } of drag.positions) element.style.removeProperty(OFFSET);
    drag = null;
  };

  const start = (event: DragEvent): void => {
    const { target, dataTransfer } = event;
    if (!preferences.value.tabbar.draggable || dataTransfer === null || event.defaultPrevented) return;
    const source = target instanceof Element ? target.closest<HTMLLIElement>('.admin-tab') : null;
    if (source?.parentElement !== list) return;
    cancel();
    const elements = Array.from(list.querySelectorAll<HTMLLIElement>(':scope > .admin-tab'));
    const from = elements.indexOf(source);
    const snapshot = tabs.value.tabs;
    const boxes = elements.map(element => element.getBoundingClientRect());
    const { left, top } = boxes[from];
    const startOrigin = origin();
    const style = getComputedStyle(list);
    drag = {
      tabs: snapshot,
      positions: boxes.map((box, index) => ({
        element: elements[index],
        width: box.width,
        center: box.left + box.width / 2 - startOrigin
      })),
      from,
      direction: style.direction === 'rtl' ? -1 : 1,
      gap: Number.parseFloat(style.columnGap) || 0,
      to: null
    };
    dataTransfer.effectAllowed = 'move';
    dataTransfer.setData('text/plain', snapshot[from].key);
    dataTransfer.setDragImage(source, event.clientX - left, event.clientY - top);
  };

  const over = (event: DragEvent): void => {
    if (drag === null) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    const to = destination(drag, event.clientX - origin());
    if (drag.to === to) return;
    // 等浏览器取完原页签图像，再显示占位。
    list.setAttribute(REORDERING, '');
    drag.positions[drag.from].element.setAttribute(PLACEHOLDER, '');
    drag.to = to;
    for (const [index, { element }] of drag.positions.entries()) {
      element.style.setProperty(OFFSET, `${offset(drag, index, to)}px`);
    }
  };

  const drop = (event: DragEvent): void => {
    if (drag === null) return;
    event.preventDefault();
    const to = destination(drag, event.clientX - origin());
    const { key } = drag.tabs[drag.from];
    cancel();
    tabs.reorder(key, to);
  };

  list.addEventListener('dragstart', start);
  list.addEventListener('dragenter', over);
  list.addEventListener('dragover', over);
  list.addEventListener('drop', drop);
  list.addEventListener('dragend', cancel);
  const unsubscribeTabs = tabs.subscribe(state => {
    if (drag && state.tabs !== drag.tabs) cancel();
  });
  const unsubscribePreferences = preferences.subscribe(state => {
    if (!state.tabbar.draggable) cancel();
  });

  return () => {
    unsubscribeTabs();
    unsubscribePreferences();
    list.removeEventListener('dragstart', start);
    list.removeEventListener('dragenter', over);
    list.removeEventListener('dragover', over);
    list.removeEventListener('drop', drop);
    list.removeEventListener('dragend', cancel);
    cancel();
  };
}
