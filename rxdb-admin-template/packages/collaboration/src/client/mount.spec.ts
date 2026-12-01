import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Identity, Notice } from '../model.js';
import type { CollaborationView, HeaderActions } from './chrome.js';
import type { WorkspaceEntry } from './controller.js';
import { modal } from './elements.js';
import { createInvitationLink } from './invitation-link.js';
import { mountCollaboration } from './mount.js';
import type { AuthSession } from './session.js';
import { resetSyncWorkbenches } from './sync-workbench.js';
import type { TeamPickerActions } from './team-picker.js';

/**
 * mount.ts 只做编排：控制器与各分区视图都换成替身，用例只看编排本身——重绘时机、界面上下文（分区与 PR 选中态）、
 * 编辑界面的生命周期、提示条与卸载清理。
 */
const h = vi.hoisted(() => {
  const controllers: FakeController[] = [];
  const prs: FakePrs[] = [];
  const state = {
    /** PR 视图里已经渲染出来的讨论线程（详情加载完之前没有）。 */
    threads: [] as string[],
    /** 共享数据区里放一个面板上的输入框（编辑区之外），用来模拟用户在面板上打字。 */
    sharedInput: false
  };
  /** 控制器替身：只有 mount.ts 直接用到的状态与方法。 */
  class FakeController extends EventTarget {
    user: Identity | null = null;
    workspace: WorkspaceEntry | null = null;
    snapshot: unknown = null;
    task: unknown = null;
    database: unknown = undefined;
    message = '';
    messageTone = 'info';
    online = true;
    unsavedInput = false;
    initialize = vi.fn(async () => undefined);
    reconnect = vi.fn(async () => undefined);
    failure = vi.fn(async (error: unknown) => {
      this.notify(error instanceof Error ? error.message : '操作失败', 'error');
      this.changed();
    });
    notify = vi.fn((message: string, tone = 'info') => {
      this.message = message;
      this.messageTone = tone;
    });
    ensureSaved = vi.fn();
    trackPresence = vi.fn();
    permits = vi.fn(() => true);
    pending = vi.fn((): unknown => null);
    pendingExpired = vi.fn(() => false);
    retryPending = vi.fn(async () => undefined);
    resendPending = vi.fn(async () => undefined);
    discardPending = vi.fn();
    selectWorkspace = vi.fn(async (workspace: WorkspaceEntry) => {
      this.workspace = workspace;
      this.snapshot = { prs: [{ id: 'p1', taskId: 't1', title: 'PR', status: 'review' }], root: 'root' };
      this.changed();
    });
    openOffline = vi.fn(async () => undefined);
    acceptInvitation = vi.fn(async (teamId: string, appId: string) =>
      this.selectWorkspace({ teamId, appId, name: teamId })
    );
    teamDatabase = vi.fn(() => (this.task ? this.database : undefined));
    dispose = vi.fn();
    constructor() {
      super();
      controllers.push(this);
    }
    changed() {
      this.dispatchEvent(new Event('change'));
    }
  }
  /** PR 分区替身：选中态与通知定位的字段同真实视图；讨论线程按 `state.threads` 渲染。 */
  class FakePrs {
    selected: string | null = null;
    selectedRecord: string | null = null;
    filter = 'all';
    tab = 'changes';
    focusThread: string | null = null;
    constructor() {
      prs.push(this);
    }
    show(id: string, tab = 'changes') {
      this.selected = id;
      this.selectedRecord = null;
      this.tab = tab;
    }
    view() {
      const node = document.createElement('div');
      node.dataset['view'] = 'prs';
      for (const id of state.threads) {
        const thread = document.createElement('div');
        thread.id = `thread-${id}`;
        node.append(thread);
      }
      return node;
    }
  }
  return {
    FakeController,
    FakePrs,
    controllers,
    prs,
    state,
    header: undefined as HeaderActions | undefined,
    picker: undefined as TeamPickerActions | undefined,
    choose: undefined as ((view: CollaborationView, focus: boolean) => void) | undefined,
    openNotice: undefined as ((notice: Notice) => void) | undefined
  };
});
type FakeController = InstanceType<typeof h.FakeController>;

vi.mock('./controller.js', () => ({ CollaborationController: h.FakeController }));
vi.mock('./pr-view.js', () => ({ PullRequestView: h.FakePrs }));
vi.mock('./chrome.js', () => ({
  canManage: () => true,
  pageHeader: (_controller: unknown, actions: HeaderActions) => {
    h.header = actions;
    return document.createElement('header');
  },
  viewTabs: (_controller: unknown, view: string, choose: (view: CollaborationView, focus: boolean) => void) => {
    h.choose = choose;
    const tabs = document.createElement('div');
    tabs.dataset['current'] = view;
    return tabs;
  }
}));
vi.mock('./team-picker.js', () => ({
  teamPicker: (_controller: unknown, actions: TeamPickerActions) => {
    h.picker = actions;
    const node = document.createElement('div');
    node.dataset['view'] = 'picker';
    return node;
  },
  openInvitationDialog: (actions: TeamPickerActions) => {
    h.picker = actions;
  }
}));
vi.mock('./workspace-view.js', () => ({
  importPreview: vi.fn(),
  noTaskNotice: () => {
    const node = document.createElement('div');
    node.dataset['view'] = 'no-task';
    return node;
  },
  tasksPanel: () => document.createElement('div'),
  sharedPanel: () => {
    const node = document.createElement('div');
    node.dataset['view'] = 'shared';
    if (!h.state.sharedInput) return node;
    const input = document.createElement('input');
    input.setAttribute('aria-label', '筛选共享记录');
    const press = document.createElement('button');
    press.textContent = '筛选';
    node.append(input, press);
    return node;
  }
}));
vi.mock('./task-view.js', () => ({
  taskView: () => {
    const node = document.createElement('div');
    node.dataset['view'] = 'task';
    return node;
  }
}));
vi.mock('./history-view.js', () => ({ historyView: () => document.createElement('div') }));
vi.mock('./admin-view.js', () => ({ adminView: () => document.createElement('div') }));
vi.mock('./notifications-view.js', () => ({
  notificationsView: (_controller: unknown, _perform: unknown, open: (notice: Notice) => void) => {
    h.openNotice = open;
    const node = document.createElement('div');
    node.dataset['view'] = 'notifications';
    return node;
  }
}));
vi.mock('./offline-shell.js', () => ({ prepareOfflineShell: vi.fn(async () => undefined) }));
vi.mock('./team-database.js', () => ({ openTeamDatabase: vi.fn() }));
vi.mock('./session.js', () => ({ authSession: vi.fn() }));

let window: Window;
beforeEach(() => {
  window = new Window({ url: 'https://app.test/collaboration' });
  for (const name of [
    'document',
    'history',
    'location',
    'CSS',
    'HTMLInputElement',
    'HTMLTextAreaElement',
    'HTMLSelectElement',
    'HTMLElement',
    'Node',
    'KeyboardEvent',
    'sessionStorage'
  ] as const)
    vi.stubGlobal(name, window[name]);
  vi.stubGlobal('window', window);
  vi.stubGlobal('navigator', { onLine: true });
  window.HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  h.controllers.length = 0;
  h.prs.length = 0;
  h.state.threads = [];
  h.state.sharedInput = false;
});
afterEach(() => {
  // 控制器由同步工作台内核持有（按接口前缀单例）：每条用例结束释放，下一条重新建
  resetSyncWorkbenches();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const alice: Identity = { id: 'alice', email: 'alice@example.test', verified: true };
const teamA: WorkspaceEntry = { teamId: 'a', appId: 'app', name: 'A' };
const teamB: WorkspaceEntry = { teamId: 'b', appId: 'app', name: 'B' };
const unsaved = Object.assign(new Error('先在编辑界面里保存或取消未保存的输入'), { code: 'unsaved' });
const settle = () => new Promise(resolve => setTimeout(resolve, 0));

function setup(prepare: (controller: FakeController) => void = () => undefined) {
  const host = document.createElement('div');
  document.body.append(host);
  const editors: { reportDirty: (dirty: boolean) => void; dispose: ReturnType<typeof vi.fn> }[] = [];
  const session = new EventTarget() as unknown as AuthSession;
  Object.assign(session, { guardLogout: vi.fn(() => () => undefined) });
  const dispose = mountCollaboration(host, {
    session,
    signIn: vi.fn(),
    createTeamDatabase: vi.fn(),
    renderEditor: (_container, context) => {
      const editor = { reportDirty: context.reportDirty, dispose: vi.fn() };
      editors.push(editor);
      return editor.dispose;
    }
  });
  const controller = h.controllers[0];
  const prs = h.prs[0];
  prepare(controller);
  controller.changed();
  const view = () => host.querySelector<HTMLElement>('[data-view]:not([data-view="shared"])')?.dataset['view'];
  return { host, controller, prs, dispose, editors, view };
}
/** 已登录并进入团队 A、在 PR 分区里选中 p1。 */
async function inPullRequest() {
  const page = setup(controller => {
    controller.user = alice;
  });
  await page.controller.selectWorkspace(teamA);
  h.choose!('prs', false);
  page.prs.show('p1');
  page.controller.changed();
  expect(page.view()).toBe('prs');
  return page;
}

describe('挂载与卸载', () => {
  it('挂载即初始化控制器；未登录时内容区是登录提示；卸载后移除监听、卸载编辑界面、关闭还开着的对话框并清空容器', async () => {
    const { host, controller, dispose, editors } = setup(controller => {
      controller.user = alice;
      controller.task = { context: { taskId: 't1' }, branchId: 'task/t1', name: 'T1' };
      controller.database = {
        scope: { teamId: 'a', appId: 'app' },
        rxdb: {},
        onWrite: () => () => undefined,
        grantsStatus: () => 'unknown',
        permits: () => false
      };
    });
    expect(controller.initialize).toHaveBeenCalledTimes(1);
    expect(editors).toHaveLength(1);
    const dialog = modal('另存为新分支');
    dialog.dialog.showModal();
    dispose();
    expect(editors[0].dispose).toHaveBeenCalledTimes(1);
    // 页面卸载只卸界面：控制器由同步工作台内核持有，不随页面释放（ADMIN-US-227）
    expect(controller.dispose).not.toHaveBeenCalled();
    expect(dialog.dialog.isConnected).toBe(false);
    expect(host.childElementCount).toBe(0);
    // 联网监听在内核里，页面卸载后照样跟随（顶栏同步组还要它）
    window.dispatchEvent(new window.Event('online'));
    expect(controller.reconnect).toHaveBeenCalledTimes(1);
    controller.changed();
    expect(host.childElementCount).toBe(0);
  });
  it('sessionStorage 里的持久草稿损坏时照常挂载与初始化，坏值被清掉', () => {
    sessionStorage.setItem('admin-collaboration-form:[null,null,null]', '{oops');
    const { controller, host } = setup();
    expect(controller.initialize).toHaveBeenCalledTimes(1);
    expect(host.textContent).toContain('登录后进入团队空间');
    expect(sessionStorage.getItem('admin-collaboration-form:[null,null,null]')).toBeNull();
  });
  it('未登录时也显示最近一条提示：初始化失败（离线时缓存授权已过期等）的原因不被吞掉', async () => {
    const { controller, host } = setup();
    await controller.failure(new Error('请联网验证身份后再打开空间里的修改'));
    expect(host.textContent).toContain('请联网验证身份后再打开空间里的修改');
  });
});

describe('换团队与接受邀请：成功之后才回到工作区', () => {
  it('切换被拦下（编辑界面还有未保存的输入）时分区与 PR 选中态保持不动', async () => {
    const { controller, prs, view } = await inPullRequest();
    controller.selectWorkspace.mockRejectedValueOnce(unsaved);
    await h.header!.selectWorkspace(teamB);
    expect(controller.failure).toHaveBeenCalledWith(unsaved);
    expect(view()).toBe('prs');
    expect(prs.selected).toBe('p1');
  });
  it('切换成功：回到工作区、清掉 PR 选中态；中途的重绘不把旧团队的 PR 当作在线状态报给新团队', async () => {
    const { controller, prs, view } = await inPullRequest();
    controller.trackPresence.mockClear();
    await h.header!.selectWorkspace(teamB);
    expect(view()).toBe('no-task');
    expect(prs.selected).toBeNull();
    expect(controller.trackPresence.mock.calls.every(([prId]) => prId === null)).toBe(true);
  });
  it('重新进入同一个团队也回到工作区', async () => {
    const { prs, view } = await inPullRequest();
    await h.header!.selectWorkspace(teamA);
    expect(view()).toBe('no-task');
    expect(prs.selected).toBeNull();
  });
  it('接受邀请被拒（有未保存的输入、令牌已消费）时分区与 PR 选中态保持不动；接受成功后回到工作区并清掉地址里的邀请', async () => {
    const { controller, prs, view, host } = await inPullRequest();
    h.header!.openInvitation();
    const link = createInvitationLink('https://app.test/collaboration', {
      teamId: 'b',
      appId: 'app',
      id: 'i',
      token: 't'
    });
    controller.acceptInvitation.mockRejectedValueOnce(unsaved);
    await expect(h.picker!.acceptInvitation(link)).rejects.toBe(unsaved);
    controller.changed();
    expect([view(), prs.selected]).toEqual(['prs', 'p1']);
    history.replaceState(null, '', '/collaboration#join=x');
    await h.picker!.perform(() => h.picker!.acceptInvitation(link));
    expect([view(), prs.selected]).toEqual(['no-task', null]);
    expect(location.hash).toBe('');
    expect(host.textContent).toContain('邀请已接受');
  });
});

describe('打字期间的重绘', () => {
  it('在面板的输入框里打字时收到变化先不重绘；焦点离开输入框之后补上', async () => {
    vi.useFakeTimers();
    h.state.sharedInput = true;
    const { controller, host } = setup(controller => {
      controller.user = alice;
    });
    await controller.selectWorkspace(teamA);
    const input = host.querySelector<HTMLInputElement>('input[aria-label="筛选共享记录"]')!;
    input.focus();
    controller.notify('团队访问已撤销', 'error');
    controller.changed();
    expect(host.textContent).not.toContain('团队访问已撤销');
    input.blur();
    await vi.advanceTimersByTimeAsync(0);
    expect(host.textContent).toContain('团队访问已撤销');
  });
  it('失焦由点击引起时等点击落定再补重绘，不换掉正被点击的按钮', async () => {
    vi.useFakeTimers();
    h.state.sharedInput = true;
    const { controller, host } = setup(controller => {
      controller.user = alice;
    });
    await controller.selectWorkspace(teamA);
    const input = host.querySelector<HTMLInputElement>('input[aria-label="筛选共享记录"]')!;
    const press = [...host.querySelectorAll('button')].find(node => node.textContent === '筛选')!;
    input.focus();
    controller.notify('团队访问已撤销', 'error');
    controller.changed();
    press.dispatchEvent(new window.PointerEvent('pointerdown', { bubbles: true }) as unknown as Event);
    input.blur();
    await vi.advanceTimersByTimeAsync(0);
    expect(press.isConnected).toBe(true);
    expect(host.textContent).not.toContain('团队访问已撤销');
    press.dispatchEvent(new window.PointerEvent('pointerup', { bubbles: true }) as unknown as Event);
    await vi.advanceTimersByTimeAsync(0);
    expect(host.textContent).toContain('团队访问已撤销');
  });
});

describe('点开通知定位讨论线程', () => {
  it('线程要等 PR 详情加载完才出现：出现之后的那次重绘再滚动过去，只滚一次', async () => {
    const { controller, prs } = await inPullRequest();
    const scroll = vi.fn();
    window.HTMLElement.prototype.scrollIntoView = scroll;
    h.choose!('notifications', false);
    h.openNotice!({ id: 'n1', prId: 'p1', threadId: 'th1' } as Notice);
    controller.changed();
    expect(scroll).not.toHaveBeenCalled();
    expect(prs.focusThread).toBe('th1');
    h.state.threads = ['th1'];
    controller.changed();
    expect(scroll).toHaveBeenCalledTimes(1);
    expect(prs.focusThread).toBeNull();
    controller.changed();
    expect(scroll).toHaveBeenCalledTimes(1);
  });
  it('线程还没出现就离开了这个 PR 的讨论：放弃定位', async () => {
    const { controller, prs } = await inPullRequest();
    h.choose!('notifications', false);
    h.openNotice!({ id: 'n1', prId: 'p1', threadId: 'th1' } as Notice);
    controller.changed();
    h.choose!('history', false);
    expect(prs.focusThread).toBeNull();
  });
});

describe('编辑界面的生命周期', () => {
  it('任务关闭时卸载编辑界面；卸载时还有没保存的输入就说明它们已丢弃，直到再打开一个编辑界面', async () => {
    const task = (id: string) => ({ context: { taskId: id }, branchId: `task/${id}`, name: id });
    const { controller, editors, host } = setup(controller => {
      controller.user = alice;
      controller.task = task('t1');
      controller.database = {
        scope: { teamId: 'a', appId: 'app' },
        rxdb: {},
        onWrite: () => () => undefined,
        grantsStatus: () => 'unknown',
        permits: () => false
      };
    });
    editors[0].reportDirty(true);
    expect(controller.unsavedInput).toBe(true);
    controller.task = null;
    controller.changed();
    expect(editors[0].dispose).toHaveBeenCalledTimes(1);
    expect(controller.unsavedInput).toBe(false);
    expect(host.querySelector('[data-discarded-input]')).not.toBeNull();
    controller.task = task('t2');
    controller.changed();
    expect(editors).toHaveLength(2);
    expect(host.querySelector('[data-discarded-input]')).toBeNull();
  });
});

describe('待确认的请求', () => {
  it('期限内按原幂等键确认或重试；超过回执保留期后可以重新发送或放弃', async () => {
    const { controller, host } = setup(controller => {
      controller.user = alice;
      controller.pending.mockReturnValue({});
    });
    const button = (name: string) => [...host.querySelectorAll('button')].find(node => node.textContent === name);
    button('确认或重试上次请求')!.click();
    await settle();
    expect(controller.retryPending).toHaveBeenCalledTimes(1);
    controller.pendingExpired.mockReturnValue(true);
    controller.changed();
    expect(button('确认或重试上次请求')).toBeUndefined();
    button('放弃上次请求')!.click();
    await settle();
    expect(controller.discardPending).toHaveBeenCalledTimes(1);
    button('重新发送上次请求')!.click();
    await settle();
    expect(controller.resendPending).toHaveBeenCalledTimes(1);
  });
});
