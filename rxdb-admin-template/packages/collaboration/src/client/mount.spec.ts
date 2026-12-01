import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Identity, Notice } from '../model.js';
import type { HeaderActions } from './chrome.js';
import type { WorkspaceEntry } from './controller.js';
import { modal } from './elements.js';
import { createInvitationLink } from './invitation-link.js';
import { mountCollaboration, type SpaceRouteState } from './mount.js';
import type { AuthSession } from './session.js';
import { parseSpacePath, spacePath, type SpaceSection } from './space-directory.js';
import { canLeaveSpace } from './space-leave.js';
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
    sharedInput: false,
    /** 我在当前空间有没有成员管理权。 */
    canManage: true
  };
  /** 控制器替身：只有 mount.ts 直接用到的状态与方法。 */
  class FakeController extends EventTarget {
    user: Identity | null = null;
    workspaces: WorkspaceEntry[] = [];
    directoryLoaded = false;
    spaceLoading = false;
    spaceLoadFailed = false;
    retrySpaceLoad = vi.fn(async () => undefined);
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
    leaveWorkspace = vi.fn(async () => {
      this.workspace = null;
      this.snapshot = null;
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
    openNotice: undefined as ((notice: Notice) => void) | undefined
  };
});
type FakeController = InstanceType<typeof h.FakeController>;

vi.mock('./controller.js', () => ({ CollaborationController: h.FakeController }));
vi.mock('./pr-view.js', () => ({ PullRequestView: h.FakePrs }));
vi.mock('./chrome.js', () => ({
  canManage: () => h.state.canManage,
  pageHeader: (_controller: unknown, actions: HeaderActions) => {
    h.header = actions;
    return document.createElement('header');
  }
}));
vi.mock('./team-picker.js', () => ({
  teamPicker: (_controller: unknown, actions: TeamPickerActions) => {
    h.picker = actions;
    const node = document.createElement('div');
    node.dataset['view'] = 'picker';
    return node;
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
    'sessionStorage',
    'localStorage'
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
  h.state.canManage = true;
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

/** 应用路由的替身：导航即按地址改位置并通知订阅者（同真实路由，地址变了才重绘）。 */
class FakeRoute {
  state: SpaceRouteState = { space: null, section: 'workspace', changeId: null };
  readonly listeners = new Set<() => void>();
  readonly navigate = vi.fn((path: string) => this.go(path));
  go(path: string) {
    const parsed = parseSpacePath(path);
    const [section, changeId] = (parsed?.path ?? 'workspace').split('/');
    this.state = { space: parsed?.space ?? null, section: section as SpaceSection, changeId: changeId ?? null };
    for (const listener of [...this.listeners]) listener();
  }
  readonly current = () => this.state;
  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
}

function setup(prepare: (controller: FakeController) => void = () => undefined, path = '/s') {
  const host = document.createElement('div');
  document.body.append(host);
  const editors: { reportDirty: (dirty: boolean) => void; dispose: ReturnType<typeof vi.fn> }[] = [];
  const session = new EventTarget() as unknown as AuthSession;
  Object.assign(session, { guardLogout: vi.fn(() => () => undefined) });
  const route = new FakeRoute();
  route.go(path);
  const dispose = mountCollaboration(host, {
    session,
    signIn: vi.fn(),
    createTeamDatabase: vi.fn(),
    renderEditor: (_container, context) => {
      const editor = { reportDirty: context.reportDirty, dispose: vi.fn() };
      editors.push(editor);
      return editor.dispose;
    },
    route
  });
  const controller = h.controllers[0];
  const prs = h.prs[0];
  prepare(controller);
  controller.changed();
  const view = () => host.querySelector<HTMLElement>('[data-view]:not([data-view="shared"])')?.dataset['view'];
  return { host, controller, prs, dispose, editors, view, route };
}
/** 已登录、可访问 A 与 B 两个空间。 */
function member(controller: FakeController) {
  controller.user = alice;
  controller.workspaces = [teamA, teamB];
  controller.directoryLoaded = true;
}
/** 已登录并按地址进入空间 A，在变更请求分区里选中 p1。 */
async function inPullRequest() {
  const page = setup(member, spacePath(teamA, 'changes/p1'));
  await settle();
  expect(page.controller.selectWorkspace).toHaveBeenCalledWith(teamA);
  expect(page.view()).toBe('prs');
  expect(page.prs.selected).toBe('p1');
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

describe('地址驱动空间与分区（ADMIN-US-237）', () => {
  it('按地址进入空间；换到另一个空间的地址就进入它、回到分支分区并清掉变更请求的选中态', async () => {
    const { controller, prs, view, route } = await inPullRequest();
    controller.trackPresence.mockClear();
    route.go(spacePath(teamB));
    await settle();
    expect(controller.selectWorkspace).toHaveBeenLastCalledWith(teamB);
    expect(view()).toBe('no-task');
    expect(prs.selected).toBeNull();
    // 中途的重绘不把旧空间的变更请求当作在线状态报给新空间
    expect(controller.trackPresence.mock.calls.every(([prId]) => prId === null)).toBe(true);
  });
  it('进入被拦下（编辑界面还有未保存的输入）：交给 failure()，控制器留在原空间', async () => {
    const { controller, route } = await inPullRequest();
    controller.selectWorkspace.mockRejectedValueOnce(unsaved);
    route.go(spacePath(teamB));
    await settle();
    expect(controller.failure).toHaveBeenCalledWith(unsaved);
    expect(controller.workspace).toEqual(teamA);
  });
  it('界面里选中别的变更请求、打开分支或从通知点进来时把地址带过去', async () => {
    const { controller, prs, route } = await inPullRequest();
    prs.show('p2');
    controller.changed();
    await settle();
    expect(route.navigate).toHaveBeenLastCalledWith(spacePath(teamA, 'changes/p2'));
    route.go(spacePath(teamA, 'notifications'));
    h.openNotice!({ id: 'n1', prId: 'p1', threadId: null } as unknown as Notice);
    controller.changed();
    await settle();
    expect(route.navigate).toHaveBeenLastCalledWith(spacePath(teamA, 'changes/p1'));
  });
  it('没有成员管理权时成员页的地址回到第一个页面', async () => {
    h.state.canManage = false;
    const { route } = setup(member, spacePath(teamA, 'members'));
    await settle();
    expect(route.navigate).toHaveBeenLastCalledWith(spacePath(teamA));
  });
  it('空间列表页：离开当前空间；点空间卡片导航到它的地址，不直接进入', async () => {
    const { controller, view, route } = await inPullRequest();
    route.go('/s');
    await settle();
    expect(controller.leaveWorkspace).toHaveBeenCalledTimes(1);
    expect(view()).toBe('picker');
    controller.selectWorkspace.mockClear();
    await h.picker!.selectWorkspace(teamB);
    expect(route.navigate).toHaveBeenLastCalledWith(spacePath(teamB));
  });
  it('地址里的空间不在可访问的清单里：显示无权访问页，不出现空间内容；清单还没读到时不下结论', async () => {
    const stranger = { teamId: 'z', appId: 'app' };
    const page = setup(controller => {
      controller.user = alice;
      controller.workspaces = [teamA];
    }, spacePath(stranger));
    await settle();
    expect(page.host.querySelector('[data-testid="space-unavailable"]')).toBeNull();
    page.controller.directoryLoaded = true;
    page.controller.changed();
    const unavailable = page.host.querySelector<HTMLElement>('[data-testid="space-unavailable"]')!;
    expect(unavailable.dataset['reason']).toBe('no-access');
    expect(page.controller.selectWorkspace).not.toHaveBeenCalled();
    unavailable.querySelector<HTMLElement>('[data-testid="space-unavailable-to-spaces"]')!.click();
    expect(page.route.navigate).toHaveBeenLastCalledWith('/s');
  });
  it('此设备首次载入期间不显示任何记录；载入失败停在载入失败页，点重试再载入（AC#2）', async () => {
    const page = setup(member, spacePath(teamA));
    await settle();
    page.controller.spaceLoading = true;
    page.controller.changed();
    expect(page.view()).toBeUndefined();
    expect(page.host.textContent).toContain('正在载入空间…');
    expect(page.host.querySelector('[data-view="shared"]')).toBeNull();
    page.controller.spaceLoading = false;
    page.controller.spaceLoadFailed = true;
    page.controller.changed();
    const failed = page.host.querySelector<HTMLElement>('[data-testid="space-unavailable"]')!;
    expect(failed.dataset['reason']).toBe('load-failed');
    failed.querySelector<HTMLElement>('[data-testid="space-unavailable-retry"]')!.click();
    await settle();
    expect(page.controller.retrySpaceLoad).toHaveBeenCalledTimes(1);
    page.controller.spaceLoadFailed = false;
    page.controller.changed();
    expect(page.host.querySelector('[data-testid="space-unavailable"]')).toBeNull();
    expect(page.view()).toBe('no-task');
  });
  it('编辑界面有未保存的输入时，换空间、去本机数据与后退离开空间都被拦下并提示；同一空间里换分区放行；卸载后不再拦（AC#8）', async () => {
    const { controller, dispose, editors } = setup(controller => {
      member(controller);
      controller.task = { context: { taskId: 't1' }, branchId: 'task/t1', name: 'T1' };
      controller.database = {
        scope: { teamId: 'a', appId: 'app' },
        rxdb: {},
        onWrite: () => () => undefined,
        grantsStatus: () => 'unknown',
        permits: () => false
      };
    }, spacePath(teamA));
    await settle();
    expect(canLeaveSpace('/dashboard')).toBe(true);
    editors[0].reportDirty(true);
    expect(canLeaveSpace(spacePath(teamB))).toBe(false);
    expect(canLeaveSpace('/dashboard')).toBe(false);
    expect(controller.failure).toHaveBeenCalledWith(expect.objectContaining({ code: 'unsaved' }));
    expect(canLeaveSpace(spacePath(teamA, 'history'))).toBe(true);
    dispose();
    expect(canLeaveSpace('/dashboard')).toBe(true);
  });
  it('刚才还在的空间不可访问了（被移出、失去查看权）：去空间列表页，不显示无权访问页', async () => {
    const { controller, route, host } = setup(member, spacePath(teamA));
    await settle();
    controller.workspace = null;
    controller.snapshot = null;
    controller.workspaces = [teamB];
    controller.changed();
    await settle();
    expect(route.navigate).toHaveBeenLastCalledWith('/s');
    expect(host.querySelector('[data-testid="space-unavailable"]')).toBeNull();
  });
  it('接受邀请被拒时停在空间列表页；接受成功后清掉地址里的邀请并导航到该空间', async () => {
    const { controller, host, route } = setup(member);
    const link = createInvitationLink('https://app.test/s', { teamId: 'b', appId: 'app', id: 'i', token: 't' });
    controller.acceptInvitation.mockRejectedValueOnce(unsaved);
    await expect(h.picker!.acceptInvitation(link)).rejects.toBe(unsaved);
    expect(route.navigate).not.toHaveBeenCalled();
    history.replaceState(null, '', '/s#join=x');
    await h.picker!.perform(() => h.picker!.acceptInvitation(link));
    expect(location.hash).toBe('');
    expect(route.navigate).toHaveBeenLastCalledWith(spacePath({ teamId: 'b', appId: 'app' }));
    expect(host.textContent).toContain('邀请已接受');
  });
});

describe('打字期间的重绘', () => {
  it('在面板的输入框里打字时收到变化先不重绘；焦点离开输入框之后补上', async () => {
    vi.useFakeTimers();
    h.state.sharedInput = true;
    const { controller, host } = setup(member, spacePath(teamA));
    await vi.advanceTimersByTimeAsync(0);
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
    const { controller, host } = setup(member, spacePath(teamA));
    await vi.advanceTimersByTimeAsync(0);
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
    const { controller, prs, route } = await inPullRequest();
    const scroll = vi.fn();
    window.HTMLElement.prototype.scrollIntoView = scroll;
    route.go(spacePath(teamA, 'notifications'));
    h.openNotice!({ id: 'n1', prId: 'p1', threadId: 'th1' } as Notice);
    controller.changed();
    await settle();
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
    const { controller, prs, route } = await inPullRequest();
    route.go(spacePath(teamA, 'notifications'));
    h.openNotice!({ id: 'n1', prId: 'p1', threadId: 'th1' } as Notice);
    controller.changed();
    await settle();
    route.go(spacePath(teamA, 'history'));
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
    const { controller, host, route } = setup(controller => {
      member(controller);
      controller.pending.mockReturnValue({ workspace: teamB, command: {}, createdAt: 1 });
    });
    const button = (name: string) => [...host.querySelectorAll('button')].find(node => node.textContent === name);
    // 提示写明请求所属的空间；确认之前先回到那个空间的地址（ADMIN-US-237）
    expect(host.textContent).toContain('空间「B」里的上次请求还没有得到确认');
    button('确认或重试上次请求')!.click();
    await settle();
    expect(route.navigate).toHaveBeenCalledWith(spacePath(teamB));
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
