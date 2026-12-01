import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Records, WorkspaceSummary } from '../model.js';
import { assetSchema } from '../schema.testing.js';
import type { CollaborationController } from './controller.js';
import type { Perform } from './elements.js';
import { importLimit } from './import-anonymous.js';
import { importPreview, noTaskNotice, tasksPanel } from './workspace-view.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  vi.stubGlobal('document', window.document);
  vi.stubGlobal('KeyboardEvent', window.KeyboardEvent);
  window.HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
});
afterEach(() => {
  vi.unstubAllGlobals();
});
const alice = { id: 'alice', email: 'alice@example.test', verified: true };
function setup(options: { permissions?: string[]; head?: string; earlier?: boolean; current?: string } = {}) {
  const snapshot = {
    name: '团队甲',
    root: 'root',
    head: options.head ?? 'root',
    members: [{ id: 'alice', email: alice.email, permissions: options.permissions ?? ['read', 'edit'] }],
    tasks: [
      { id: 't1', name: '较早的任务', ownerId: 'alice' },
      { id: 'tx', name: '别人的任务', ownerId: 'bob' },
      { id: 't2', name: '新的任务', ownerId: 'alice' }
    ],
    earlier: { prs: false, tasks: options.earlier ?? false, notices: false }
  } as unknown as WorkspaceSummary;
  const controller = {
    user: alice,
    snapshot,
    // 界面判定的来源（团队库的授权快照或在线成员列表）由控制器决定，见 controller.spec.ts
    permits: (permission: string) => (options.permissions ?? ['read', 'edit']).includes(permission),
    task: options.current ? { context: { taskId: options.current } } : null,
    // 我的分支：控制器合并本机未登记的与云端登记的（新的在上），见 controller.spec.ts
    myBranches: () => [
      { id: 't2', name: '新的任务', local: false },
      { id: 't1', name: '较早的任务', local: false }
    ],
    createTask: vi.fn(async () => undefined),
    openTask: vi.fn(async () => undefined),
    loadEarlierTasks: vi.fn(async () => undefined),
    sharedRecords: vi.fn((): Records | undefined => undefined),
    schema: () => assetSchema,
    loadSchema: vi.fn(async () => assetSchema),
    loadSharedRecords: vi.fn(async (): Promise<Records> => ({})),
    importRecords: vi.fn(async () => undefined)
  };
  const perform: Perform = async work => {
    await work();
  };
  const button = (root: ParentNode, name: string) =>
    [...root.querySelectorAll('button')].find(node => node.textContent === name);
  return { controller, view: controller as unknown as CollaborationController, perform, button };
}

describe('上下文区「我的分支」', () => {
  it('按输入的名称新建任务，回车与点击都可以', async () => {
    const { view, controller, perform, button } = setup();
    const panel = tasksPanel(view, perform);
    const name = panel.querySelector<HTMLInputElement>('input[aria-label="分支名称"]')!;
    name.value = '采购电脑';
    button(panel, '新建分支')!.click();
    await vi.waitFor(() => expect(controller.createTask).toHaveBeenCalledWith('采购电脑'));
    // 上一次点击执行完、按钮恢复可用之后再按回车
    await vi.waitFor(() => expect(button(panel, '新建分支')!.disabled).toBe(false));
    name.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await vi.waitFor(() => expect(controller.createTask).toHaveBeenCalledTimes(2));
  });
  it('只列出本人的任务，新的在上；打开着的那个标为当前；点击打开任务', async () => {
    const { view, controller, perform } = setup({ current: 't1' });
    const items = [...tasksPanel(view, perform).querySelectorAll<HTMLButtonElement>('ul button')];
    expect(items.map(node => node.getAttribute('aria-label'))).toEqual(['打开分支：新的任务', '打开分支：较早的任务']);
    expect(items.map(node => node.getAttribute('aria-current'))).toEqual([null, 'true']);
    items[0].click();
    await vi.waitFor(() => expect(controller.openTask).toHaveBeenCalledWith('t2'));
  });
  it('有更早的分支时提供加载入口；应用提供本机数据读取时才有「从本机数据导入…」入口', async () => {
    const { view, controller, perform, button } = setup({ earlier: true });
    const importAnonymous = vi.fn(async () => undefined);
    const panel = tasksPanel(view, perform, importAnonymous);
    button(panel, '加载更早的分支')!.click();
    await vi.waitFor(() => expect(controller.loadEarlierTasks).toHaveBeenCalledTimes(1));
    button(panel, '从本机数据导入…')!.click();
    await vi.waitFor(() => expect(importAnonymous).toHaveBeenCalledTimes(1));
    expect(button(tasksPanel(view, perform), '从本机数据导入…')).toBeUndefined();
  });
});

describe('工作区主栏', () => {
  it('还没打开分支：引导新建或打开分支', () => {
    expect(noTaskNotice().textContent).toContain('还没有打开的分支');
  });
});

describe('从本机数据导入（ADMIN-US-238 AC#6）', () => {
  const local: Records = {
    a: { entity: 'AssetCategory', fields: { name: '本机分类' } },
    b: { entity: 'AssetCategory', fields: { name: '本机分类' } }
  };
  it('对话框列出条数、同 ID 记录与冲突，确认后按填写的名称新建分支并复制进去；界面不出现「匿名」', async () => {
    const { view, controller, perform } = setup();
    controller.loadSharedRecords.mockResolvedValue({ a: { entity: 'AssetCategory', fields: { name: '共享' } } });
    await importPreview(view, perform, async () => local);
    const dialog = document.querySelector('dialog')!;
    expect(dialog.textContent).toContain('将 2 条本机记录复制到 团队甲 的新分支');
    expect(dialog.textContent).not.toContain('匿名');
    expect(dialog.textContent).toContain('同 ID 记录 1 条');
    expect(dialog.textContent).toContain('同 ID 记录将采用本机内容：a');
    dialog.querySelector<HTMLInputElement>('input[aria-label="新分支名称"]')!.value = '整理分类';
    [...dialog.querySelectorAll('button')].find(node => node.textContent === '导入到新分支')!.click();
    await vi.waitFor(() => expect(controller.importRecords).toHaveBeenCalledWith('整理分类', local, assetSchema));
    expect(document.querySelector('dialog')).toBeNull();
  });
  it('超过单个版本的上限时写明本次条数、上限与先在本机数据里分批整理，不能确认', async () => {
    const { view, perform } = setup();
    const many: Records = Object.fromEntries(
      Array.from({ length: importLimit + 1 }, (_, index) => [
        `r${index}`,
        { entity: 'AssetCategory', fields: { name: `分类 ${index}` } }
      ])
    );
    await importPreview(view, perform, async () => many);
    const dialog = document.querySelector('dialog')!;
    expect(dialog.textContent).toContain(
      `本次 ${importLimit + 1} 条，超过单个版本的上限 ${importLimit} 条：请先在本机数据里分批整理后再导入`
    );
    const confirm = [...dialog.querySelectorAll('button')].find(node => node.textContent === '导入到新分支')!;
    expect(confirm.disabled).toBe(true);
  });
  it('完整性冲突如实列出条数与明细，确认按钮仍然可用：草稿允许不合格，合并时再拦', async () => {
    const { view, controller, perform } = setup();
    const broken: Records = {
      orphan: { entity: 'Asset', fields: { name: '没有分类的资产', categoryId: 'missing' } },
      blank: { entity: 'AssetCategory', fields: { description: '缺名称' } }
    };
    await importPreview(view, perform, async () => broken);
    const dialog = document.querySelector('dialog')!;
    expect(dialog.textContent).toContain('冲突 2 条');
    const issues = [...dialog.querySelectorAll('li')].map(node => node.textContent);
    expect(issues).toEqual(
      expect.arrayContaining(['orphan / categoryId：关联记录不存在', 'blank / name：必填文本不能为空'])
    );
    const confirm = [...dialog.querySelectorAll('button')].find(node => node.textContent === '导入到新分支')!;
    expect(confirm.disabled).toBe(false);
    confirm.click();
    await vi.waitFor(() =>
      expect(controller.importRecords).toHaveBeenCalledWith('从本机数据导入', broken, assetSchema)
    );
  });
  it('取消关闭对话框，不复制任何记录', async () => {
    const { view, controller, perform } = setup();
    await importPreview(view, perform, async () => local);
    const dialog = document.querySelector('dialog')!;
    [...dialog.querySelectorAll('button')].find(node => node.textContent === '取消')!.click();
    expect(document.querySelector('dialog')).toBeNull();
    expect(controller.importRecords).not.toHaveBeenCalled();
  });
});
