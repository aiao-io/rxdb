import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Records, WorkspaceSummary } from '../model.js';
import { assetSchema } from '../schema.testing.js';
import type { CollaborationController } from './controller.js';
import type { Perform } from './elements.js';
import { importLimit, type LocalRecords } from './import-anonymous.js';
import { planImport } from './import-plan.js';
import { importEntry, importPreview, noTaskNotice } from './workspace-view.js';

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
    createTask: vi.fn(async () => undefined),
    openTask: vi.fn(async () => undefined),
    loadEarlierTasks: vi.fn(async () => undefined),
    sharedRecords: vi.fn((): Records | undefined => undefined),
    schema: () => assetSchema,
    loadSchema: vi.fn(async () => assetSchema),
    loadSharedRecords: vi.fn(async (): Promise<Records> => ({}))
  };
  const perform: Perform = async work => {
    await work();
  };
  const button = (root: ParentNode, name: string) =>
    [...root.querySelectorAll('button')].find(node => node.textContent === name);
  return { controller, view: controller as unknown as CollaborationController, perform, button };
}

describe('上下文区的「从本机数据导入…」（ADMIN-US-238 AC#6）', () => {
  it('一个按钮，点它打开导入预览；新建、打开与切换分支在顶栏分支芯片的下拉里（ADMIN-US-249）', () => {
    const open = vi.fn();
    const entry = importEntry(open);
    expect(entry.textContent).toBe('从本机数据导入…');
    expect(entry.dataset['testid']).toBe('import-local');
    entry.click();
    expect(open).toHaveBeenCalledOnce();
  });
});

describe('工作区主栏', () => {
  it('还没打开分支：引导新建或打开分支', () => {
    expect(noTaskNotice().textContent).toContain('还没有打开的分支');
  });
});

describe('从本机数据导入的预览（ADMIN-US-239 步骤三）', () => {
  /** 当前分支上已有的「办公」；本机数据里两条新分类、一条同标识的「办公」，另有工作台里没有的实体。 */
  const current: Records = { office: { entity: 'AssetCategory', fields: { name: '办公', description: null } } };
  const local: LocalRecords = {
    records: {
      a: { entity: 'AssetCategory', fields: { name: '本机分类甲' } },
      b: { entity: 'AssetCategory', fields: { name: '本机分类乙' } },
      office: { entity: 'AssetCategory', fields: { name: '本机的办公' } }
    } satisfies Records,
    skipped: [{ entity: 'Note', count: 3 }]
  };
  /** 控制器替身：预览由真实的 planImport 算出，写入按给定的批次报告进度。 */
  function importing(source: LocalRecords = local, base = current, progress: [number, number][] = []) {
    const { view, controller, perform } = setup();
    const preview = { schema: assetSchema, local: source, current: base, plan: planImport(source, base, assetSchema) };
    const importLocal = vi.fn(
      async (_preview: unknown, _choices: unknown, onBatch?: (batch: number, imported: number) => void) => {
        for (const [batch, imported] of progress) onBatch?.(batch, imported);
      }
    );
    Object.assign(controller, { localImportPreview: vi.fn(async () => preview), importLocal });
    return { view, perform, preview, importLocal };
  }
  const dialog = () => document.querySelector<HTMLElement>('[data-testid="import-preview"]')!;
  const part = (testid: string) => [...dialog().querySelectorAll<HTMLElement>(`[data-testid="${testid}"]`)];
  const confirm = () => part('import-preview-confirm')[0] as HTMLButtonElement;

  it('按实体列出将导入的条数，列出工作台里没有因而不导入的实体与条数；写明成为当前分支的修改、不推送；界面不出现「匿名」', async () => {
    const { view, perform } = importing();
    await importPreview(view, perform, async () => local);
    expect(dialog().textContent).not.toContain('匿名');
    expect(dialog().textContent).toContain('成为当前分支的修改');
    expect(part('import-preview-entity').map(row => [row.dataset['entity'], row.dataset['count']])).toEqual([
      ['AssetCategory', '2']
    ]);
    expect(part('import-preview-skipped').map(row => row.textContent)).toEqual([expect.stringContaining('Note')]);
    expect(part('import-preview-skipped')[0]!.textContent).toContain('3');
  });

  it('同标识记录逐条选覆盖或跳过，或一次对全部选同一项；没选完不能确认；按实体的条数随选择变化；确认后按选择写进当前分支', async () => {
    const { view, perform, preview, importLocal } = importing();
    await importPreview(view, perform, async () => local);
    const [duplicate] = part('import-preview-duplicate');
    expect(duplicate!.dataset['record']).toBe('office');
    expect(duplicate!.dataset['choice']).toBe('');
    expect(confirm().disabled).toBe(true);
    [...duplicate!.querySelectorAll('button')].find(node => node.textContent === '覆盖')!.click();
    expect(part('import-preview-duplicate')[0]!.dataset['choice']).toBe('overwrite');
    expect(part('import-preview-entity')[0]!.dataset['count']).toBe('3');
    expect(confirm().disabled).toBe(false);
    [...part('import-preview-choose-all')[0]!.querySelectorAll('button')]
      .find(node => node.textContent === '全部跳过')!
      .click();
    expect(part('import-preview-duplicate')[0]!.dataset['choice']).toBe('skip');
    expect(part('import-preview-entity')[0]!.dataset['count']).toBe('2');
    confirm().click();
    await vi.waitFor(() => expect(importLocal).toHaveBeenCalledWith(preview, { office: 'skip' }, expect.any(Function)));
    await vi.waitFor(() => expect(document.querySelector('[data-testid="import-preview"]')).toBeNull());
  });

  it('完整性冲突如实列出，写明需要在合并前改正、否则合并会被检查拦下；确认仍可用', async () => {
    const broken = {
      records: {
        orphan: { entity: 'Asset', fields: { name: '没有分类的资产', categoryId: 'missing' } }
      } satisfies Records,
      skipped: []
    };
    const { view, perform } = importing(broken, {});
    await importPreview(view, perform, async () => broken);
    expect(part('import-preview-check').map(row => row.textContent)).toEqual([
      expect.stringContaining('关联记录不存在')
    ]);
    expect(dialog().textContent).toContain('合并前');
    expect(confirm().disabled).toBe(false);
  });

  it('超过单个版本的上限：写明将分几批写入、推送时超出的部分会分批上传，确认可用；写入时显示第几批、共几批与已导入的条数', async () => {
    const many = {
      records: Object.fromEntries(
        Array.from({ length: importLimit + 1 }, (_, index) => [
          `r${index}`,
          { entity: 'AssetCategory', fields: { name: `分类 ${index}` } }
        ])
      ) as Records,
      skipped: []
    };
    const batches = Math.ceil((importLimit + 1) / 500);
    const progress: [number, number][] = [
      [1, 500],
      [2, 1000]
    ];
    const { view, perform, importLocal } = importing(many, {}, progress);
    let release!: () => void;
    const held = new Promise<void>(resolve => (release = resolve));
    importLocal.mockImplementationOnce(async (_preview, _choices, onBatch) => {
      for (const [batch, imported] of progress) onBatch?.(batch, imported);
      await held;
    });
    await importPreview(view, perform, async () => many);
    const note = part('import-preview-batches')[0]!;
    expect(note.textContent).toContain(String(batches));
    expect(note.textContent).toContain('分批上传');
    expect(confirm().disabled).toBe(false);
    confirm().click();
    await vi.waitFor(() => expect(part('import-progress')[0]?.dataset['batch']).toBe('2'));
    const shown = part('import-progress')[0]!;
    expect([shown.dataset['batches'], shown.dataset['imported']]).toEqual([String(batches), '1000']);
    release();
    await vi.waitFor(() => expect(document.querySelector('[data-testid="import-preview"]')).toBeNull());
  }, 20_000);

  it('中途失败：对话框留着，写明已导入与剩余的条数，再导入一次只补剩余的记录', async () => {
    const { view, perform, importLocal } = importing(local, current, [[1, 1]]);
    importLocal.mockImplementationOnce(async (_preview, _choices, onBatch) => {
      onBatch?.(1, 1);
      throw new Error('写入失败');
    });
    const tolerant: Perform = async work => {
      await work().catch(() => undefined);
    };
    await importPreview(view, tolerant, async () => local);
    [...part('import-preview-choose-all')[0]!.querySelectorAll('button')]
      .find(node => node.textContent === '全部覆盖')!
      .click();
    confirm().click();
    await vi.waitFor(() => expect(part('import-progress')[0]?.dataset['state']).toBe('failed'));
    expect(part('import-progress')[0]!.textContent).toContain('已导入 1 条');
    expect(part('import-progress')[0]!.textContent).toContain('剩余 2 条');
    void perform;
  });

  it('取消关闭对话框，不写任何记录', async () => {
    const { view, perform, importLocal } = importing();
    await importPreview(view, perform, async () => local);
    [...dialog().querySelectorAll('button')].find(node => node.textContent === '取消')!.click();
    expect(document.querySelector('[data-testid="import-preview"]')).toBeNull();
    expect(importLocal).not.toHaveBeenCalled();
  });
});
