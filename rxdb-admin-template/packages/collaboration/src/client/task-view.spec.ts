import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Perform } from './elements.js';
import { taskView, type TaskPrActions, type TaskViewController } from './task-view.js';
import type { TaskView } from './team-tasks.js';
import { useTranslation } from './translate.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  vi.stubGlobal('document', window.document);
  window.HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
});
afterEach(() => {
  useTranslation(undefined);
  vi.unstubAllGlobals();
});
const root = 'root';
function open(overrides: Partial<TaskView> = {}): TaskView {
  return {
    context: { userId: 'alice', teamId: 'team', appId: 'assets', taskId: 'task' },
    name: '采购',
    nameSource: 'user',
    registered: true,
    behind: 0,
    base: root,
    branchId: 'task/task/1',
    remoteHead: root,
    localHead: root,
    saved: 0,
    restoring: false,
    commits: [],
    unpushed: 0,
    uploads: [],
    ...overrides
  };
}
function setup(
  task: TaskView,
  options: {
    online?: boolean;
    unsaved?: boolean;
    pr?: TaskPrActions;
  } = {}
) {
  const controller = {
    task,
    online: options.online ?? true,
    unsavedInput: options.unsaved ?? false,
    discardDraft: vi.fn(async () => undefined),
    fork: vi.fn(async () => undefined)
  } satisfies TaskViewController;
  const perform: Perform = async work => {
    await work();
  };
  const view = taskView(controller, perform, options.pr);
  const buttons = (name: string) => [...view.querySelectorAll('button')].filter(node => node.textContent === name);
  const texts = () => [...view.querySelectorAll('p')].map(node => node.textContent);
  return { controller, view, buttons, texts };
}

describe('任务视图把已保存未提交、已提交未同步与已同步分开显示（ADMIN-US-205 AC#3～5）', () => {
  it('工作树有条目：已保存未提交，可以放弃草稿', () => {
    const { view, buttons } = setup(open({ saved: 2 }));
    expect(view.querySelector('[role="status"]')?.textContent).toBe('有已保存未提交的改动（2 项）');
    expect(view.querySelector<HTMLElement>('[data-task-state]')?.dataset['taskState']).toBe('saved');
    expect(buttons('放弃修改')).toHaveLength(1);
  });
  it('工作树干净、远端头之后还有本机提交：已提交未同步，没有可放弃的草稿', () => {
    const { view, buttons } = setup(open({ localHead: 'c1', unpushed: 1 }));
    expect(view.querySelector('[role="status"]')?.textContent).toBe('有已提交未同步的提交（1 个）');
    expect(view.querySelector<HTMLElement>('[data-task-state]')?.dataset['taskState']).toBe('committed');
    expect(buttons('放弃修改')).toHaveLength(0);
  });
  it('工作树干净、没有未同步提交：已同步', () => {
    const { view } = setup(open({ localHead: 'c1', remoteHead: 'c1' }));
    expect(view.querySelector('[role="status"]')?.textContent).toBe('已同步：本机与远端确认的版本一致');
    expect(view.querySelector<HTMLElement>('[data-task-state]')?.dataset['taskState']).toBe('synced');
  });
  it('来自历史恢复的工作树单独标出，恢复会话期间也能放弃', () => {
    const { texts, buttons } = setup(open({ saved: 1, restoring: true }));
    expect(texts()).toContain('工作树来自历史版本的恢复，同步后形成新的提交');
    expect(buttons('放弃修改')).toHaveLength(1);
  });
  it('编辑界面里有未保存的输入时另起一行标出，三种状态照常显示：未保存的输入与已保存的工作树分开（AC#5）', () => {
    const { view } = setup(open({ saved: 2 }), { unsaved: true });
    const unsaved = view.querySelector<HTMLElement>('[data-unsaved-input]');
    expect(unsaved?.textContent).toBe('有未保存的输入：先在编辑界面里保存或取消，才能推送或切换分支');
    expect(unsaved?.getAttribute('role')).toBe('status');
    expect(view.querySelector<HTMLElement>('[data-task-state]')?.textContent).toBe('有已保存未提交的改动（2 项）');
    expect(view.querySelector<HTMLElement>('[data-task-state]')?.dataset['taskState']).toBe('saved');

    const synced = setup(open({ localHead: 'c1', remoteHead: 'c1' }), { unsaved: true });
    expect(synced.view.querySelector('[data-unsaved-input]')).not.toBeNull();
    expect(synced.view.querySelector<HTMLElement>('[data-task-state]')?.dataset['taskState']).toBe('synced');
  });
  it('没有未保存的输入时不显示那一行', () => {
    expect(setup(open({ saved: 1 })).view.querySelector('[data-unsaved-input]')).toBeNull();
  });
  it('产品文案经词条表翻译，任务名与提交 ID 原样显示', () => {
    useTranslation(key => `<${key.replace('collaboration.', '')}>`);
    const { view } = setup(open({ saved: 1 }));
    expect(view.querySelector('h2')?.textContent).toBe('<任务：{v0}>');
    expect(view.querySelector('[role="status"]')?.textContent).toBe('<有已保存未提交的改动（{v0} 项）>');
  });
});

describe('任务视图的动作', () => {
  it('推送与拉取只在顶栏同步组里：状态条没有旧的「同步」「拉取」、过期上传的确认按钮、版本信息行与本机提交历史（ADMIN-US-229 AC#9）', () => {
    const { view, buttons } = setup(open({ localHead: 'c2', remoteHead: 'c1', unpushed: 1 }));
    for (const name of ['同步', '拉取', '确认推送过期的版本']) expect(buttons(name)).toHaveLength(0);
    expect(view.querySelector('[data-local-head]')).toBeNull();
    expect(view.querySelector('[data-commit-id]')).toBeNull();
    expect(view.querySelector('details')).toBeNull();
  });
  it('放弃草稿先确认：取消什么都不做，确认之后才放弃', async () => {
    const { buttons, controller } = setup(open({ saved: 1 }));
    buttons('放弃修改')[0].click();
    const dialog = () => document.querySelector('dialog');
    expect(dialog()?.textContent).toContain('列表与表单回到任务上次提交的版本');
    [...dialog()!.querySelectorAll('button')].find(node => node.textContent === '取消')!.click();
    await vi.waitFor(() => expect(dialog()).toBeNull());
    expect(controller.discardDraft).not.toHaveBeenCalled();
    buttons('放弃修改')[0].click();
    [...dialog()!.querySelectorAll('button')].find(node => node.textContent === '确认放弃')!.click();
    await vi.waitFor(() => expect(controller.discardDraft).toHaveBeenCalledTimes(1));
  });
  it('另存为新任务在对话框里填名称，带上输入的名称另存；离线时不可用', async () => {
    const { buttons, controller } = setup(open({ remoteHead: 'c1', localHead: 'c2', unpushed: 1 }));
    buttons('另存为新任务…')[0].click();
    await vi.waitFor(() => expect(document.querySelector('dialog')).not.toBeNull());
    const dialog = document.querySelector('dialog')!;
    const name = dialog.querySelector<HTMLInputElement>('input[aria-label="另存任务名称"]')!;
    expect(name.value).toBe('采购（分叉）');
    name.value = '保留本机';
    [...dialog.querySelectorAll('button')].find(node => node.textContent === '另存为新分支')!.click();
    await vi.waitFor(() => expect(controller.fork).toHaveBeenCalledWith('保留本机'));
    expect(document.querySelector('dialog')).toBeNull();
    expect(setup(open(), { online: false }).buttons('另存为新任务…')[0].disabled).toBe(true);
  });
  it('挂载方给出创建入口时显示「创建 PR…」；任务已有进行中的 PR 时改为「查看 PR」；都不给时两者都没有', async () => {
    const createPr = vi.fn();
    const showPr = vi.fn();
    const creatable = setup(open(), { pr: { createPr } });
    expect(creatable.buttons('查看变更请求')).toHaveLength(0);
    creatable.buttons('创建变更请求…')[0].click();
    await vi.waitFor(() => expect(createPr).toHaveBeenCalledTimes(1));
    const existing = setup(open(), { pr: { createPr, showPr, openPr: { id: 'p1', title: '采购' } } });
    expect(existing.buttons('创建变更请求…')).toHaveLength(0);
    existing.buttons('查看变更请求')[0].click();
    await vi.waitFor(() => expect(showPr).toHaveBeenCalledWith('p1'));
    const none = setup(open());
    expect([...none.buttons('创建变更请求…'), ...none.buttons('查看变更请求')]).toHaveLength(0);
  });
});
