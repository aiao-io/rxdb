import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { changesList, type ChangesListHandlers, type ChangesListOptions } from './my-changes-list.js';
import { changeNodes, entityTotals, type ChangesView } from './my-changes-tree.js';
import type { PendingRow } from './pending-rows.js';

let window: Window;
beforeEach(() => {
  window = new Window({ url: 'https://app.test/' });
  for (const name of ['document', 'HTMLElement', 'Node', 'KeyboardEvent'] as const) vi.stubGlobal(name, window[name]);
  vi.stubGlobal('window', window);
});
afterEach(() => vi.unstubAllGlobals());

const row = (entity: string, recordId: string, operation: PendingRow['operation'] = 'update'): PendingRow => ({
  key: `assets:${entity}:${recordId}`,
  entity,
  recordId,
  operation,
  before: null,
  after: null,
  fields: [],
  unchanged: false
});
const rows = [row('Asset', 'a1', 'insert'), row('Asset', 'a2'), row('Category', 'c1', 'delete')];

function setup(view: ChangesView = 'tree', extra: Partial<ChangesListOptions> = {}, collapsed: string[] = []) {
  const handlers: ChangesListHandlers = { select: vi.fn(), toggle: vi.fn(), focusNode: vi.fn() };
  const list = changesList({
    nodes: changeNodes(rows, { view, collapsed: new Set(collapsed), totals: entityTotals(rows) }),
    view,
    label: '未推送的修改',
    selectedKey: 'assets:Asset:a2',
    cursorKey: null,
    nameOf: item => `记录 ${item.recordId}`,
    entityName: entity => (entity === 'Asset' ? '资产' : '分类'),
    handlers,
    ...extra
  });
  document.body.append(list.element);
  list.connect();
  const nodes = () => [...list.element.children] as HTMLElement[];
  const press = (target: HTMLElement, key: string) => {
    const event = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target.dispatchEvent(event as unknown as Event);
    return event.defaultPrevented;
  };
  return { list, handlers, nodes, press };
}

describe('修改清单（树形与列表）', () => {
  it('树形：role=tree，文件夹带展开状态与层级，记录是 treeitem 且标明层级、位置与总数；Tab 序列里只有选中的那一行', () => {
    const { list, nodes } = setup('tree');
    expect(list.element.getAttribute('role')).toBe('tree');
    expect(list.element.getAttribute('aria-label')).toBe('未推送的修改');
    expect(list.element.dataset['testid']).toBe('my-changes-list');
    expect(nodes().map(node => node.getAttribute('role'))).toEqual([
      'treeitem',
      'treeitem',
      'treeitem',
      'treeitem',
      'treeitem'
    ]);
    const [folder, a1, a2, , c1] = nodes();
    expect(folder.getAttribute('aria-expanded')).toBe('true');
    expect(folder.getAttribute('aria-level')).toBe('1');
    expect(folder.textContent).toBe('资产（2）');
    expect([a1, a2, c1].map(node => node.getAttribute('aria-level'))).toEqual(['2', '2', '2']);
    expect([a1, a2].map(node => [node.getAttribute('aria-posinset'), node.getAttribute('aria-setsize')])).toEqual([
      ['1', '2'],
      ['2', '2']
    ]);
    expect(nodes().map(node => node.tabIndex)).toEqual([-1, -1, 0, -1, -1]);
    expect(a2.getAttribute('aria-selected')).toBe('true');
    expect(a1.getAttribute('aria-selected')).toBe('false');
    expect(a1.textContent).toBe('记录 a1新增');
  });

  it('列表：role=listbox，记录是 option，没有层级，每行有实体名；光标优先于选中，都没有时是第一个', () => {
    const { nodes } = setup('list');
    expect(nodes().map(node => node.getAttribute('role'))).toEqual(['option', 'option', 'option']);
    expect(nodes().every(node => !node.hasAttribute('aria-level'))).toBe(true);
    expect(nodes().map(node => node.textContent)).toEqual(['记录 a1资产新增', '记录 a2资产修改', '记录 c1分类删除']);
    expect(nodes().map(node => node.tabIndex)).toEqual([-1, 0, -1]);
    document.body.replaceChildren();
    const cursor = setup('list', { cursorKey: 'row:assets:Category:c1' });
    expect(cursor.nodes().map(node => node.tabIndex)).toEqual([-1, -1, 0]);
    document.body.replaceChildren();
    const none = setup('list', { selectedKey: null });
    expect(none.nodes().map(node => node.tabIndex)).toEqual([0, -1, -1]);
  });

  it('点击：记录是选中并打开，文件夹是展开或折叠；文件夹折叠着时 aria-expanded 为 false 且它下面的记录不在文档里', () => {
    const { nodes, handlers } = setup('tree', {}, ['Asset']);
    expect(nodes().map(node => node.dataset['focusKey'])).toEqual([
      'folder:Asset',
      'folder:Category',
      'row:assets:Category:c1'
    ]);
    expect(nodes()[0].getAttribute('aria-expanded')).toBe('false');
    nodes()[0].click();
    expect(handlers.toggle).toHaveBeenCalledWith('Asset');
    nodes()[2].click();
    expect(handlers.select).toHaveBeenCalledWith('assets:Category:c1', true);
  });

  it('键盘：上下方向键与 Home、End 走节点（交给页面决定选中还是只移光标）；两头不越界', () => {
    const { nodes, handlers, press } = setup('tree');
    const focus = vi.mocked(handlers.focusNode);
    expect(press(nodes()[2], 'ArrowDown')).toBe(true);
    expect(focus).toHaveBeenLastCalledWith('folder:Category');
    press(nodes()[2], 'ArrowUp');
    expect(focus).toHaveBeenLastCalledWith('row:assets:Asset:a1');
    press(nodes()[2], 'Home');
    expect(focus).toHaveBeenLastCalledWith('folder:Asset');
    press(nodes()[2], 'End');
    expect(focus).toHaveBeenLastCalledWith('row:assets:Category:c1');
    press(nodes()[0], 'ArrowUp');
    expect(focus).toHaveBeenLastCalledWith('folder:Asset');
    press(nodes()[4], 'ArrowDown');
    expect(focus).toHaveBeenLastCalledWith('row:assets:Category:c1');
  });

  it('树形的 ←、→：展开着的文件夹 ← 折叠、→ 走到第一条记录；折叠着的文件夹 → 展开、← 不动；记录 ← 回到文件夹、→ 不动', () => {
    const { nodes, handlers, press } = setup('tree');
    expect(press(nodes()[0], 'ArrowRight')).toBe(true);
    expect(handlers.focusNode).toHaveBeenLastCalledWith('row:assets:Asset:a1');
    expect(press(nodes()[0], 'ArrowLeft')).toBe(true);
    expect(handlers.toggle).toHaveBeenLastCalledWith('Asset');
    expect(press(nodes()[2], 'ArrowLeft')).toBe(true);
    expect(handlers.focusNode).toHaveBeenLastCalledWith('folder:Asset');
    expect(press(nodes()[2], 'ArrowRight')).toBe(false);
    document.body.replaceChildren();
    const folded = setup('tree', {}, ['Asset']);
    expect(folded.press(folded.nodes()[0], 'ArrowLeft')).toBe(false);
    expect(folded.press(folded.nodes()[0], 'ArrowRight')).toBe(true);
    expect(folded.handlers.toggle).toHaveBeenLastCalledWith('Asset');
  });

  it('列表里 ←、→ 不起作用；回车与空格：记录是打开、文件夹是展开或折叠；别的键放行', () => {
    const list = setup('list');
    expect(list.press(list.nodes()[0], 'ArrowLeft')).toBe(false);
    expect(list.press(list.nodes()[0], 'ArrowRight')).toBe(false);
    expect(list.press(list.nodes()[0], 'a')).toBe(false);
    expect(list.press(list.nodes()[1], 'Enter')).toBe(true);
    expect(list.handlers.select).toHaveBeenLastCalledWith('assets:Asset:a2', true);
    list.press(list.nodes()[0], ' ');
    expect(list.handlers.select).toHaveBeenLastCalledWith('assets:Asset:a1', true);
    document.body.replaceChildren();
    const tree = setup('tree');
    tree.press(tree.nodes()[0], 'Enter');
    expect(tree.handlers.toggle).toHaveBeenLastCalledWith('Asset');
    expect(tree.press(tree.list.element, 'ArrowDown')).toBe(false);
  });

  it('connect(revealKey) 把节点滚进视口：条数很多时窗口跟过去，没有这个节点时保持原位', () => {
    const many = Array.from({ length: 500 }, (_, index) => row('Asset', `a${String(index).padStart(3, '0')}`));
    const scroller = document.createElement('div') as unknown as HTMLElement;
    Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 320 });
    Object.defineProperty(scroller, 'scrollHeight', { configurable: true, value: 500 * 32 });
    scroller.getBoundingClientRect = () => ({ top: 0 }) as DOMRect;
    document.body.append(scroller);
    /** 在滚动容器里挂一份新的清单并连接。 */
    const mount = (revealKey?: string) => {
      const list = changesList({
        nodes: changeNodes(many, { view: 'list', collapsed: new Set(), totals: entityTotals(many) }),
        view: 'list',
        label: '清单',
        selectedKey: null,
        cursorKey: null,
        nameOf: item => item.recordId,
        entityName: () => '资产',
        handlers: { select: vi.fn(), toggle: vi.fn(), focusNode: vi.fn() },
        scroller: () => scroller
      });
      list.element.getBoundingClientRect = () => ({ top: -scroller.scrollTop }) as DOMRect;
      scroller.replaceChildren(list.element);
      list.connect(revealKey);
      return list;
    };
    const ids = (list: { element: HTMLElement }) =>
      [...list.element.children].map(node => (node as HTMLElement).dataset['recordId']);
    const revealed = mount('row:assets:Asset:a400');
    expect(ids(revealed)).toContain('a400');
    expect(ids(revealed)).not.toContain('a100');
    const before = scroller.scrollTop;
    expect(before).toBeGreaterThan(12000);
    revealed.dispose();
    const kept = mount('row:没有这个');
    expect(scroller.scrollTop).toBe(before);
    kept.dispose();
  });
});
