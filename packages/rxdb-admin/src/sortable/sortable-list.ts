const REORDERING = 'data-reordering';
const PLACEHOLDER = 'data-reorder-placeholder';
const OFFSET = '--admin-reorder-offset';

/** 排列方向：`x` 横向（页签栏）、`y` 纵向（偏好里的部件列表）。 */
export type SortableAxis = 'x' | 'y';

/** 一次放下的结果：下标都基于拖动开始时的快照。 */
export interface SortableMove {
  /** 被拖项的键。 */
  readonly key: string;
  /** 起始下标。 */
  readonly from: number;
  /** 目标下标。 */
  readonly to: number;
}

/** {@link bindSortableList} 的选项。 */
export interface SortableListOptions {
  /** 可拖项的选择器，单个复合选择器，匹配列表的直接子元素。 */
  readonly itemSelector: string;
  /** 排列方向。 */
  readonly axis: SortableAxis;
  /**
   * 接收放下的区域，必须包含列表；缺省就是列表自己。纵向列表把指针拖到最上或最下时常常越出列表，
   * 区域放宽到列表的外层容器，在边缘外一点放手也照常提交；落点仍按指针相对列表的位置计算。
   */
  readonly zone?: HTMLElement;
  /** 当前是否允许拖动排序，每次开始拖动时读取。 */
  readonly enabled: () => boolean;
  /** 此刻每一项的键，顺序与 DOM 一致；开始拖动时取快照，数量必须与可拖项一致，否则不开始拖动。 */
  readonly keys: () => readonly string[];
  /** 每一项所在的分组，顺序与 DOM 一致：只能在同组内移动，如固定页签与普通页签。缺省全部同组。 */
  readonly groups?: () => readonly unknown[];
  /** 放下后提交；起止下标相同不调用。 */
  readonly onReorder: (move: SortableMove) => void;
  /**
   * 订阅「拖动应当终止」的外部信号（数据变了、偏好关闭了排序）：调用传入的 `cancel` 撤销预览并忽略后续放下。
   * @returns 取消订阅的函数。
   */
  readonly watch?: (cancel: () => void) => () => void;
}

interface AxisReader {
  readonly start: (box: DOMRect) => number;
  readonly size: (box: DOMRect) => number;
  readonly pointer: (event: DragEvent) => number;
  readonly scroll: (list: HTMLElement) => number;
  readonly gap: (style: CSSStyleDeclaration) => string;
  readonly direction: (style: CSSStyleDeclaration) => 1 | -1;
}

const AXES: Record<SortableAxis, AxisReader> = {
  x: {
    start: box => box.left,
    size: box => box.width,
    pointer: event => event.clientX,
    scroll: list => list.scrollLeft,
    gap: style => style.columnGap,
    direction: style => (style.direction === 'rtl' ? -1 : 1)
  },
  y: {
    start: box => box.top,
    size: box => box.height,
    pointer: event => event.clientY,
    scroll: list => list.scrollTop,
    gap: style => style.rowGap,
    direction: () => 1
  }
};

interface Slot {
  readonly element: HTMLElement;
  readonly size: number;
  readonly center: number;
  readonly group: unknown;
}

interface DragSession {
  readonly keys: readonly string[];
  readonly slots: readonly Slot[];
  readonly from: number;
  readonly direction: number;
  readonly gap: number;
  to: number | null;
}

function destination(drag: DragSession, pointer: number): number {
  const { slots, from, direction } = drag;
  const { group } = slots[from];
  let to = from;
  for (const [index, slot] of slots.entries()) {
    if (slot.group !== group) continue;
    const distance = (pointer - slot.center) * direction;
    if (index < from && distance <= 0) return index;
    if (index > from && distance >= 0) to = index;
  }
  return to;
}

function offset(drag: DragSession, index: number, to: number): number {
  const { from, slots, direction, gap } = drag;
  if (from === to || index < Math.min(from, to) || index > Math.max(from, to)) return 0;
  const step = Math.sign(to - from) * direction;
  const source = slots[from];
  if (index !== from) return -step * (source.size + gap);
  const target = slots[to];
  return target.center - source.center + (step * (target.size - source.size)) / 2;
}

/**
 * 给列表绑定拖放排序：页签栏与偏好里的部件列表共用，两处的拖动效果因此一致。
 *
 * @remarks
 * 预览只移动 DOM：被拖项在原位留下虚线占位（列表带 `data-reordering`、被拖项带 `data-reorder-placeholder`，样式在 `admin.css`），
 * 夹在起止之间的相邻项按 `--admin-reorder-offset` 滑动让位；放下时才经 {@link SortableListOptions.onReorder} 提交到存储。
 * 列表元素的 `gap` 必须是真实的 CSS 间距（不能用外边距），相邻项让位的距离才算得准。
 * @param list - 直接包含可拖项的列表元素，顺序与数据一致。
 * @param options - 方向、数据快照与提交。
 * @returns 解绑侦听器并清理预览的函数。
 */
export function bindSortableList(list: HTMLElement, options: SortableListOptions): () => void {
  const axis = AXES[options.axis];
  const zone = options.zone ?? list;
  let drag: DragSession | null = null;
  const origin = (): number => axis.start(list.getBoundingClientRect()) - axis.scroll(list);

  const cancel = (): void => {
    if (drag === null) return;
    list.removeAttribute(REORDERING);
    drag.slots[drag.from].element.removeAttribute(PLACEHOLDER);
    for (const { element } of drag.slots) element.style.removeProperty(OFFSET);
    drag = null;
  };

  const start = (event: DragEvent): void => {
    const { target, dataTransfer } = event;
    if (!options.enabled() || dataTransfer === null || event.defaultPrevented) return;
    const source = target instanceof Element ? target.closest<HTMLElement>(options.itemSelector) : null;
    if (source?.parentElement !== list) return;
    cancel();
    const elements = Array.from(list.querySelectorAll<HTMLElement>(`:scope > ${options.itemSelector}`));
    const keys = options.keys();
    // 渲染还没跟上数据时下标会错位，宁可不拖
    if (elements.length !== keys.length) return;
    const from = elements.indexOf(source);
    const groups = options.groups?.() ?? [];
    const boxes = elements.map(element => element.getBoundingClientRect());
    const startOrigin = origin();
    const style = getComputedStyle(list);
    drag = {
      keys,
      slots: boxes.map((box, index) => ({
        element: elements[index],
        size: axis.size(box),
        center: axis.start(box) + axis.size(box) / 2 - startOrigin,
        group: groups[index]
      })),
      from,
      direction: axis.direction(style),
      gap: Number.parseFloat(axis.gap(style)) || 0,
      to: null
    };
    dataTransfer.effectAllowed = 'move';
    dataTransfer.setData('text/plain', keys[from]);
    dataTransfer.setDragImage(source, event.clientX - boxes[from].left, event.clientY - boxes[from].top);
  };

  const over = (event: DragEvent): void => {
    if (drag === null) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    const to = destination(drag, axis.pointer(event) - origin());
    if (drag.to === to) return;
    // 等浏览器取完被拖项的图像，再显示占位。
    list.setAttribute(REORDERING, options.axis);
    drag.slots[drag.from].element.setAttribute(PLACEHOLDER, '');
    drag.to = to;
    for (const [index, { element }] of drag.slots.entries()) {
      element.style.setProperty(OFFSET, `${offset(drag, index, to)}px`);
    }
  };

  const drop = (event: DragEvent): void => {
    if (drag === null) return;
    event.preventDefault();
    const { keys, from } = drag;
    const to = destination(drag, axis.pointer(event) - origin());
    cancel();
    if (to !== from) options.onReorder({ key: keys[from], from, to });
  };

  list.addEventListener('dragstart', start);
  list.addEventListener('dragend', cancel);
  zone.addEventListener('dragenter', over);
  zone.addEventListener('dragover', over);
  zone.addEventListener('drop', drop);
  const unwatch = options.watch?.(cancel);

  return () => {
    unwatch?.();
    list.removeEventListener('dragstart', start);
    list.removeEventListener('dragend', cancel);
    zone.removeEventListener('dragenter', over);
    zone.removeEventListener('dragover', over);
    zone.removeEventListener('drop', drop);
    cancel();
  };
}
