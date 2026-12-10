/**
 * 「我的修改」页修改页签的清单（2026-12-10）：树形或列表两种视图，虚拟滚动，键盘与无障碍属性。
 *
 * @remarks
 * 视图与节点序列见 `my-changes-tree.ts`，滚动窗口见 `virtual-list.ts`。每一行固定 32px，只渲染视口附近的行，所以修改再多也不卡；
 * 光标所在的节点（选中的记录或键盘走到的文件夹）一直留在文档里，Tab 序列不断。树形用 `role="tree"` 与 `treeitem`（带层级与位置），列表用 `role="listbox"` 与
 * `option`；因为行不全在文档里，位置经 `aria-setsize`、`aria-posinset` 写明。键盘：上下方向键、Home、End 走节点（走到记录就选中它，走到文件夹只移动光标），
 * 树形里 → 展开、← 折叠或回到所在文件夹，回车与空格打开记录（窄屏进入详情）或展开、折叠文件夹。
 * 本模块没有自己的状态：选中、光标、折叠都由页面保管，每次重绘时传进来；动作经 {@link ChangesListHandlers} 交回页面。
 */
import { element, userElement } from './elements.js';
import { icon } from './icons.js';
import { statusMark } from './my-changes-history.js';
import { folderIndexOf, nodeFocusKey, type ChangeNode, type ChangesView } from './my-changes-tree.js';
import type { PendingRow } from './pending-rows.js';
import { tx } from './translate.js';
import { mountVirtualList } from './virtual-list.js';

/** 清单每一行的固定高度（px）。 */
export const changeRowHeight = 32;

/** 清单交回页面的动作。 */
export interface ChangesListHandlers {
  /** 选中一条记录；`open` 为真时是「打开」（回车、空格、点击），窄屏进入详情 */
  select(key: string, open: boolean): void;
  /** 展开或折叠一个实体的文件夹 */
  toggle(entity: string): void;
  /** 光标移到另一个节点（焦点键）：记录同时被选中，文件夹只移动光标 */
  focusNode(focusKey: string): void;
}

/** {@link changesList} 的选项。 */
export interface ChangesListOptions {
  /** 要显示的节点序列 */
  readonly nodes: readonly ChangeNode[];
  readonly view: ChangesView;
  /** 清单的无障碍名称（已翻译） */
  readonly label: string;
  /** 选中的记录（{@link PendingRow.key}） */
  readonly selectedKey: string | null;
  /** 光标所在节点的焦点键；没有时取选中的记录，再没有取第一个节点 */
  readonly cursorKey: string | null;
  /** 记录的显示名（用户内容，原样显示） */
  readonly nameOf: (row: PendingRow) => string;
  /** 实体的显示名（已翻译） */
  readonly entityName: (entity: string) => string;
  readonly handlers: ChangesListHandlers;
  /** 滚动视口；缺省取离清单最近的、真的在滚动的祖先 */
  readonly scroller?: () => HTMLElement | null;
  /** 视口外上下各多渲染几行；缺省取虚拟列表的默认值 */
  readonly overscan?: number;
}

/** 一份清单。 */
export interface ChangesList {
  /** 清单元素（`data-testid="my-changes-list"`）：放进页面之后调用 {@link ChangesList.connect} */
  readonly element: HTMLElement;
  /**
   * 放进文档之后调用：渲染窗口、监听滚动。
   *
   * @param revealKey - 要滚进视口的节点（焦点键）；不给时保持当前的滚动位置
   */
  connect(revealKey?: string | null): void;
  /** 取消监听、清空窗口 */
  dispose(): void;
}

const rowClasses =
  'flex h-8 min-w-0 cursor-pointer items-center gap-2 border-b border-l-2 border-base-300 border-l-transparent pe-3 text-sm hover:bg-base-200/70 aria-selected:border-l-primary aria-selected:bg-primary/10 aria-selected:font-medium';
const folderClasses =
  'flex h-8 min-w-0 cursor-pointer items-center gap-1.5 border-b border-base-300 bg-base-200/40 px-3 text-xs font-semibold text-base-content/70 hover:bg-base-200/70';

/**
 * 创建修改清单。
 *
 * @param options - 节点、视图、选中与光标，以及交回页面的动作
 * @returns 清单
 */
export function changesList(options: ChangesListOptions): ChangesList {
  const { nodes, view, handlers } = options;
  const tree = view === 'tree';
  const indexOfKey = (focusKey: string | null) =>
    focusKey === null ? -1 : nodes.findIndex(node => nodeFocusKey(node) === focusKey);
  /** 在 Tab 序列里的节点：光标所在的，没有时是选中的记录，再没有是第一个。 */
  const current = (): number => {
    const byCursor = indexOfKey(options.cursorKey);
    if (byCursor >= 0) return byCursor;
    const bySelected = options.selectedKey === null ? -1 : indexOfKey(`row:${options.selectedKey}`);
    return (
      bySelected >= 0 ? bySelected
      : nodes.length ? 0
      : -1
    );
  };

  const folder = (node: Extract<ChangeNode, { kind: 'folder' }>, tabbable: boolean): HTMLElement => {
    const item = element('div', '', folderClasses);
    item.setAttribute('role', 'treeitem');
    item.setAttribute('aria-expanded', String(node.expanded));
    item.setAttribute('aria-level', '1');
    item.setAttribute('aria-setsize', String(node.setsize));
    item.setAttribute('aria-posinset', String(node.posinset));
    item.dataset['testid'] = 'my-changes-folder';
    item.dataset['entity'] = node.entity;
    item.dataset['focusKey'] = nodeFocusKey(node);
    item.tabIndex = tabbable ? 0 : -1;
    item.append(
      icon(node.expanded ? 'chevron-down' : 'chevron-right', 'size-3.5'),
      element(
        'span',
        tx('{v0}（{v1}）', { v0: options.entityName(node.entity), v1: node.total }),
        'min-w-0 flex-1 truncate',
        true
      )
    );
    item.addEventListener('click', () => handlers.toggle(node.entity));
    return item;
  };

  const record = (node: Extract<ChangeNode, { kind: 'row' }>, tabbable: boolean): HTMLElement => {
    const { row } = node;
    const item = element('div', '', `${rowClasses} ${node.level === 2 ? 'ps-8' : 'ps-3'}`);
    item.setAttribute('role', tree ? 'treeitem' : 'option');
    item.setAttribute('aria-selected', String(row.key === options.selectedKey));
    if (tree) item.setAttribute('aria-level', String(node.level));
    item.setAttribute('aria-setsize', String(node.setsize));
    item.setAttribute('aria-posinset', String(node.posinset));
    item.dataset['testid'] = 'my-changes-row';
    item.dataset['entity'] = row.entity;
    item.dataset['recordId'] = row.recordId;
    item.dataset['operation'] = row.operation;
    item.dataset['key'] = row.key;
    item.dataset['focusKey'] = nodeFocusKey(node);
    item.tabIndex = tabbable ? 0 : -1;
    item.append(userElement('span', options.nameOf(row), 'min-w-0 flex-1 truncate'));
    // 列表里没有文件夹，实体名写在每一行上（照 VS Code 列表视图里文件名后面淡色的路径）
    if (!tree)
      item.append(
        element(
          'span',
          options.entityName(row.entity),
          'max-w-[45%] shrink-0 truncate text-xs text-base-content/70',
          true
        )
      );
    item.append(statusMark(row.operation));
    item.addEventListener('click', () => handlers.select(row.key, true));
    return item;
  };

  const virtual = mountVirtualList({
    count: nodes.length,
    rowHeight: changeRowHeight,
    pinned: () => [current()],
    ...(options.scroller ? { scroller: options.scroller } : {}),
    ...(options.overscan === undefined ? {} : { overscan: options.overscan }),
    render: index => {
      const node = nodes[index];
      const tabbable = index === current();
      return node.kind === 'folder' ? folder(node, tabbable) : record(node, tabbable);
    }
  });
  const list = virtual.element;
  list.dataset['testid'] = 'my-changes-list';
  list.setAttribute('role', tree ? 'tree' : 'listbox');
  list.setAttribute('aria-label', options.label);

  list.addEventListener('keydown', event => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-focus-key]');
    if (!target || !list.contains(target)) return;
    const index = indexOfKey(target.dataset['focusKey'] ?? null);
    if (index < 0) return;
    const node = nodes[index];
    const go = (to: number) => handlers.focusNode(nodeFocusKey(nodes[Math.min(nodes.length - 1, Math.max(0, to))]));
    switch (event.key) {
      case 'ArrowDown':
        go(index + 1);
        break;
      case 'ArrowUp':
        go(index - 1);
        break;
      case 'Home':
        go(0);
        break;
      case 'End':
        go(nodes.length - 1);
        break;
      case 'ArrowRight':
        if (!tree || node.kind !== 'folder') return;
        if (node.expanded) go(index + 1);
        else handlers.toggle(node.entity);
        break;
      case 'ArrowLeft': {
        if (!tree) return;
        if (node.kind === 'folder') {
          if (!node.expanded) return;
          handlers.toggle(node.entity);
          break;
        }
        const parent = folderIndexOf(nodes, index);
        if (parent < 0) return;
        go(parent);
        break;
      }
      case 'Enter':
      case ' ':
        if (node.kind === 'folder') handlers.toggle(node.entity);
        else handlers.select(node.key, true);
        break;
      default:
        return;
    }
    event.preventDefault();
  });

  return {
    element: list,
    connect(revealKey) {
      virtual.connect();
      const index = indexOfKey(revealKey ?? null);
      if (index >= 0) virtual.reveal(index);
    },
    dispose: () => virtual.dispose()
  };
}
