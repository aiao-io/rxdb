import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Identity, Notice } from '../model.js';
import type { HeaderActions } from './chrome.js';
import type { WorkspaceEntry } from './controller.js';
import { modal } from './elements.js';
import { createInvitationLink } from './invitation-link.js';
import { mountCollaboration, type SpaceRouteState } from './mount.js';
import type { AuthSession } from './session.js';
import { pickWorkbench, sameSpace, spaceRouteOf } from './space-directory.js';
import { canLeaveSpace, reportSpaceUnsaved } from './space-leave.js';
import { resetSyncWorkbenches } from './sync-workbench.js';
import type { TeamPickerActions } from './team-picker.js';

/**
 * mount.ts 只做编排：控制器与各分区视图都换成替身，用例只看编排本身——进入唯一的工作台、重绘时机、界面上下文（分区与
 * PR 选中态）、工作台实体页报来的未保存输入、提示条与卸载清理。
 */
const h = vi.hoisted(() => {
  const controllers: FakeController[] = [];
  const prs: FakePrs[] = [];
  const state = {
    /** PR 视图里已经渲染出来的讨论线程（详情加载完之前没有）。 */
    threads: [] as string[],
    /** 共享数据区里放一个面板上的输入框（编辑区之外），用来模拟用户在面板上打字。 */
    sharedInput: false,
    /** 我在工作台有没有成员管理权。 */
    canManage: true
  };
  /** 控制器替身：只有 mount.ts 直接用到的状态与方法。 */
  class FakeController extends EventTarget {
    user: Identity | null = null;
    workspaces: WorkspaceEntry[] = [];
    directoryLoaded = false;
    /** 部署里唯一的工作区：同真实控制器，按标识顺序取可见清单里的第一个。 */
    workbench = vi.fn((): WorkspaceEntry | null => pickWorkbench(this.workspaces));
    /** 此设备上这个身份进入过的工作台（离线进入取它）。 */
    rememberedWorkbench = vi.fn((): WorkspaceEntry | null => null);
    /** 此设备留有这个身份的工作台副本（区分无权访问与还不是成员）。 */
    hasDeviceCopy = vi.fn(() => false);
    spaceLoading = false;
    spaceLoadFailed = false;
    spaceLocksMissing = false;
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
    // 同步工作台内核读的（ADMIN-US-230 ↓N、ADMIN-US-249 修改清零）
    localMainHead = vi.fn((): string | null => null);
    pendingMain = vi.fn(async (): Promise<number | null> => null);
    settleName = vi.fn(async () => undefined);
    gate: unknown = null;
    followed: string | null = null;
    resolveMoved = vi.fn(async () => undefined);
    dismissFollowed = vi.fn(() => {
      this.followed = null;
      this.changed();
    });
    offlineDrafts: unknown[] = [];
    spaceLoadedOnDevice = vi.fn<(space: WorkspaceEntry) => boolean>(() => false);
    enterSpaceOffline = vi.fn(async (space: WorkspaceEntry) => {
      this.workspace = { teamId: space.teamId, appId: space.appId, name: space.teamId };
      this.changed();
    });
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
    perform: undefined as ((work: () => Promise<unknown>) => Promise<void>) | undefined,
    picker: undefined as TeamPickerActions | undefined,
    openNotice: undefined as ((notice: Notice) => void) | undefined
  };
});
type FakeController = InstanceType<typeof h.FakeController>;

vi.mock('./controller.js', () => ({ CollaborationController: h.FakeController }));
vi.mock('./pr-view.js', () => ({ PullRequestView: h.FakePrs }));
vi.mock('./chrome.js', () => ({
  settingsViews: ['members', 'invite', 'invitations', 'protection'],
  canManage: () => h.state.canManage,
  pageHeader: (_controller: unknown, actions: HeaderActions) => {
    h.header = actions;
    return document.createElement('header');
  }
}));
vi.mock('./team-picker.js', () => ({
  offlineTasks: (entries: { name: string }[]) => {
    const node = document.createElement('div');
    node.dataset['view'] = 'offline-tasks';
    node.textContent = entries.map(entry => entry.name).join('、');
    return node;
  },
  invitationCard: (actions: TeamPickerActions) => {
    h.picker = actions;
    const node = document.createElement('div');
    node.dataset['view'] = 'invitation';
    return node;
  }
}));
vi.mock('./workspace-view.js', () => ({
  importPreview: vi.fn(),
  importEntry: () => document.createElement('button'),
  // 上下文区的提示：放一个输入框与按钮，用来模拟用户在上下文区里打字、点按钮
  noTaskNotice: () => {
    const node = document.createElement('div');
    node.dataset['view'] = 'no-task';
    if (!h.state.sharedInput) return node;
    const input = document.createElement('input');
    input.setAttribute('aria-label', '分支名称');
    const press = document.createElement('button');
    press.textContent = '新建分支';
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
vi.mock('./history-view.js', () => ({
  // 历史分区：留下 perform，用来模拟「从此版本恢复为新分支的修改」这类在分区里打开分支的操作
  historyView: (_controller: unknown, perform: (work: () => Promise<unknown>) => Promise<void>) => {
    h.perform = perform;
    return document.createElement('div');
  }
}));
vi.mock('./members-view.js', () => ({ membersView: () => document.createElement('div') }));
vi.mock('./invite-view.js', () => ({ inviteView: () => document.createElement('div') }));
vi.mock('./invitations-view.js', () => ({ invitationsView: () => document.createElement('div') }));
vi.mock('./protection-view.js', () => ({ protectionView: () => document.createElement('div') }));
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
  window = new Window({ url: 'https://app.test/' });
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

/** 应用路由的替身：导航即按站点根下的地址改位置并通知订阅者（同真实路由，地址变了才重绘）。 */
class FakeRoute {
  state: SpaceRouteState = { section: 'entities', changeId: null };
  readonly listeners = new Set<() => void>();
  readonly navigate = vi.fn((path: string) => this.go(path));
  go(path: string) {
    this.state = spaceRouteOf(new URL(path, 'https://app.test').pathname).location;
    for (const listener of [...this.listeners]) listener();
  }
  readonly current = () => this.state;
  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
}

function setup(prepare: (controller: FakeController) => void = () => undefined, path = '/entities') {
  const host = document.createElement('div');
  document.body.append(host);
  const session = new EventTarget() as unknown as AuthSession;
  Object.assign(session, { guardLogout: vi.fn(() => () => undefined) });
  const route = new FakeRoute();
  route.go(path);
  const dispose = mountCollaboration(host, {
    session,
    signIn: vi.fn(),
    createTeamDatabase: vi.fn(),
    route
  });
  const controller = h.controllers[0];
  const prs = h.prs[0];
  prepare(controller);
  controller.changed();
  const view = () => host.querySelector<HTMLElement>('[data-view]')?.dataset['view'];
  return { host, controller, prs, dispose, view, route };
}
/** 已登录，是部署里唯一的工作台 A 的成员。 */
function member(controller: FakeController) {
  controller.user = alice;
  controller.workspaces = [teamA];
  controller.directoryLoaded = true;
}
/** 已登录并进入工作台 A，按地址在变更请求分区里选中 p1。 */
async function inPullRequest() {
  const page = setup(member, '/changes/p1');
  await settle();
  expect(page.controller.selectWorkspace).toHaveBeenCalledWith(teamA);
  expect(page.view()).toBe('prs');
  expect(page.prs.selected).toBe('p1');
  return page;
}

describe('挂载与卸载', () => {
  it('挂载即初始化控制器；卸载后移除监听、关闭还开着的对话框并清空容器', async () => {
    const { host, controller, dispose } = setup(controller => {
      controller.user = alice;
    });
    expect(controller.initialize).toHaveBeenCalledTimes(1);
    const dialog = modal('另存为新分支');
    dialog.dialog.showModal();
    dispose();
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
    expect(host.textContent).toContain('登录后进入工作台');
    expect(sessionStorage.getItem('admin-collaboration-form:[null,null,null]')).toBeNull();
  });
  it('未登录时也显示最近一条提示：初始化失败（离线时缓存授权已过期等）的原因不被吞掉', async () => {
    const { controller, host } = setup();
    await controller.failure(new Error('请联网验证身份后再打开工作台里的修改'));
    expect(host.textContent).toContain('请联网验证身份后再打开工作台里的修改');
  });
});

describe('进入唯一的工作台与地址驱动的分区（ADMIN-US-237，D-25 改写）', () => {
  it('挂载即进入部署里唯一的工作台，地址里没有工作台标识；可见多个工作区时按标识顺序稳定地取第一个', async () => {
    const page = setup(controller => {
      member(controller);
      controller.workspaces = [teamB, teamA];
    }, '/history');
    await settle();
    expect(page.controller.selectWorkspace).toHaveBeenCalledTimes(1);
    expect(page.controller.selectWorkspace).toHaveBeenCalledWith(teamA);
    expect(page.route.current().section).toBe('history');
    // 已经在工作台里：之后的变化不再重复进入
    page.controller.changed();
    await settle();
    expect(page.controller.selectWorkspace).toHaveBeenCalledTimes(1);
  });
  it('在分区里打开了另一条分支（如从历史恢复）：回到实体页', async () => {
    const page = setup(member, '/history');
    await settle();
    page.controller.task = { context: { taskId: 't1' }, branchId: 'b1' };
    page.route.navigate.mockClear();
    await h.perform!(async () => {
      page.controller.task = { context: { taskId: 't2' }, branchId: 'b2' };
    });
    await settle();
    expect(page.route.navigate).toHaveBeenLastCalledWith('/entities');
  });
  it('界面里选中别的变更请求、打开分支或从通知点进来时把地址带过去', async () => {
    const { controller, prs, route } = await inPullRequest();
    prs.show('p2');
    controller.changed();
    await settle();
    expect(route.navigate).toHaveBeenLastCalledWith('/changes/p2');
    route.go('/notifications');
    h.openNotice!({ id: 'n1', prId: 'p1', threadId: null } as unknown as Notice);
    controller.changed();
    await settle();
    expect(route.navigate).toHaveBeenLastCalledWith('/changes/p1');
  });
  it('没有成员管理权时成员页的地址回到第一个页面', async () => {
    h.state.canManage = false;
    const { route } = setup(member, '/members');
    await settle();
    expect(route.navigate).toHaveBeenLastCalledWith('/entities');
  });
  it('读不到部署的工作区：清单还没读到时不下结论；此设备没有副本是「还不是成员」页并带接受邀请，留有副本是无权访问页', async () => {
    const page = setup(controller => {
      controller.user = alice;
    }, '/changes');
    await settle();
    expect(page.host.querySelector('[data-testid="space-unavailable"]')).toBeNull();
    page.controller.directoryLoaded = true;
    page.controller.changed();
    const unavailable = () => page.host.querySelector<HTMLElement>('[data-testid="space-unavailable"]');
    expect(unavailable()?.dataset['reason']).toBe('not-member');
    expect(unavailable()?.querySelector('[data-view="invitation"]')).not.toBeNull();
    expect(page.controller.selectWorkspace).not.toHaveBeenCalled();
    page.controller.hasDeviceCopy.mockReturnValue(true);
    page.controller.changed();
    expect(unavailable()?.dataset['reason']).toBe('no-access');
    expect(unavailable()?.querySelector('[data-view="invitation"]')).toBeNull();
    // 两种页面都不出现回到空间列表的入口（D-25 没有空间列表）
    expect(page.host.querySelector('[data-testid="space-unavailable-to-spaces"]')).toBeNull();
  });
  it('刚才还在的工作台不可访问了（被移出、失去查看权）：离开工作台，此设备留有副本时显示无权访问页', async () => {
    const { controller, host } = setup(member, '/entities');
    await settle();
    controller.workspaces = [];
    controller.hasDeviceCopy.mockReturnValue(true);
    controller.changed();
    await settle();
    expect(controller.leaveWorkspace).toHaveBeenCalledTimes(1);
    expect(host.querySelector<HTMLElement>('[data-testid="space-unavailable"]')?.dataset['reason']).toBe('no-access');
  });
  it('浏览器没有 Web Locks：显示不支持页，不进入工作台（ADMIN-US-250）', async () => {
    const page = setup(controller => {
      member(controller);
      controller.spaceLocksMissing = true;
    });
    await settle();
    const unavailable = page.host.querySelector<HTMLElement>('[data-testid="space-unavailable"]')!;
    expect(unavailable.dataset['reason']).toBe('locks-unavailable');
    expect(unavailable.textContent).toContain('浏览器不支持');
    expect(page.controller.selectWorkspace).not.toHaveBeenCalled();
  });
  it('此设备首次载入期间不显示任何记录；载入失败停在载入失败页，点重试再载入（AC#2）', async () => {
    const page = setup(member);
    await settle();
    page.controller.spaceLoading = true;
    page.controller.changed();
    expect(page.view()).toBeUndefined();
    expect(page.host.textContent).toContain('正在载入工作台…');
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
  it('实体页有未保存的输入时，去本机数据、工作台里的另一个菜单与后退都被拦下并提示；只换查询参数放行；输入保存或取消后放行；卸载后不再拦（ADMIN-US-237 AC#8、ADMIN-US-238 AC#4）', async () => {
    const entity = '/entities/assets/Asset';
    const { controller, dispose } = setup(member, entity);
    await settle();
    history.replaceState(null, '', entity);
    expect(canLeaveSpace('/local')).toBe(true);
    reportSpaceUnsaved(true);
    expect(canLeaveSpace('/local')).toBe(false);
    expect(canLeaveSpace('/local/entities/assets/Asset')).toBe(false);
    expect(canLeaveSpace('/history')).toBe(false);
    expect(canLeaveSpace('/entities/assets/AssetCategory')).toBe(false);
    expect(controller.failure).toHaveBeenCalledWith(expect.objectContaining({ code: 'unsaved' }));
    expect(canLeaveSpace(`${entity}?filter=x`)).toBe(true);
    reportSpaceUnsaved(false);
    expect(canLeaveSpace('/history')).toBe(true);
    reportSpaceUnsaved(true);
    dispose();
    expect(canLeaveSpace('/local')).toBe(true);
    history.replaceState(null, '', '/');
  });
  it('「还不是成员」页接受邀请：被拒时不导航；接受成功后清掉地址里的邀请、进入工作台并回到站点根', async () => {
    const { controller, host, route } = setup(controller => {
      controller.user = alice;
      controller.directoryLoaded = true;
    });
    await settle();
    expect(h.picker).toBeDefined();
    const link = createInvitationLink('https://app.test/', { teamId: 'b', appId: 'app', id: 'i', token: 't' });
    controller.acceptInvitation.mockRejectedValueOnce(unsaved);
    await expect(h.picker!.acceptInvitation(link)).rejects.toBe(unsaved);
    expect(route.navigate).not.toHaveBeenCalled();
    history.replaceState(null, '', '/#join=x');
    controller.acceptInvitation.mockImplementationOnce(async (teamId: string, appId: string) => {
      controller.workspaces = [{ teamId, appId, name: 'B' }];
      await controller.selectWorkspace({ teamId, appId, name: 'B' });
    });
    await h.picker!.perform(() => h.picker!.acceptInvitation(link));
    // 接受期间清单还没重读：不能因此离开工作台（否则接受被静默取消）
    expect(controller.leaveWorkspace).not.toHaveBeenCalled();
    expect(location.hash).toBe('');
    expect(route.navigate).toHaveBeenLastCalledWith('/');
    expect(host.textContent).toContain('邀请已接受');
  });
});

describe('离线打开工作台地址（ADMIN-US-237 AC#5）', () => {
  /** 已登录（身份来自本机缓存）但离线；此设备上这个身份进入过工作台 A。 */
  const offline = (loaded: boolean) => (controller: FakeController) => {
    controller.user = alice;
    controller.online = false;
    controller.rememberedWorkbench.mockReturnValue(teamA);
    controller.spaceLoadedOnDevice.mockImplementation(space => loaded && sameSpace(space, teamA));
  };
  it('此设备载入过工作台：不联网进入它，实体页上方列出离线可继续的分支', async () => {
    const page = setup(controller => {
      offline(true)(controller);
      controller.offlineDrafts = [
        { context: { ...teamA, userId: 'alice', taskId: 't1' }, name: '甲的分支', branchId: 'b1' },
        { context: { ...teamB, userId: 'alice', taskId: 't2' }, name: '乙的分支', branchId: 'b2' }
      ];
    }, '/entities/assets/Asset');
    await settle();
    expect(page.controller.enterSpaceOffline).toHaveBeenCalledWith(teamA);
    expect(page.controller.selectWorkspace).not.toHaveBeenCalled();
    expect(page.host.dataset['section']).toBe('entities');
    expect(page.host.textContent).toContain('甲的分支');
    expect(page.host.textContent).not.toContain('乙的分支');
  });
  it('没载入过（或此设备从未进入过）：说明首次进入需要联网，不进入', async () => {
    const page = setup(offline(false), '/history');
    await settle();
    expect(page.controller.enterSpaceOffline).not.toHaveBeenCalled();
    expect(page.host.querySelector<HTMLElement>('[data-testid="space-unavailable"]')?.dataset['reason']).toBe(
      'offline-first-entry'
    );
  });
  it('离线且身份已过期（没有可用身份）：说明需要联网重新登录', async () => {
    const page = setup(controller => {
      controller.online = false;
    }, '/entities');
    await settle();
    expect(page.host.querySelector<HTMLElement>('[data-testid="space-unavailable"]')?.dataset['reason']).toBe('locked');
  });
});

describe('空间的遮罩与跟随提示（ADMIN-US-250）', () => {
  it('busy：原生模态对话框写明谁在做什么与已进行多久，Esc 不关闭；结束后自动消失', async () => {
    window.HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    const page = setup(member);
    await settle();
    page.controller.gate = { reason: 'busy', operation: 'pull', remote: true, startedAt: Date.now() };
    page.controller.changed();
    await settle();
    const gate = document.querySelector<HTMLElement>('[data-testid="space-gate"]')!;
    expect(gate.dataset['reason']).toBe('busy');
    expect(gate.hasAttribute('open')).toBe(true);
    expect(gate.textContent).toContain('另一个标签页正在拉取');
    expect(gate.querySelector('[data-testid="space-gate-elapsed"]')?.textContent).toBe('已进行 0 秒');
    const cancel = new window.Event('cancel', { cancelable: true });
    gate.dispatchEvent(cancel as unknown as Event);
    expect(cancel.defaultPrevented).toBe(true);
    page.controller.gate = null;
    page.controller.changed();
    await settle();
    expect(document.querySelector('[data-testid="space-gate"]')).toBeNull();
  });
  it('本页自己的独占段：遮罩立即挡住但晚一点显出来；撤掉后焦点还给同一标识的元素（被重绘换掉的芯片）', async () => {
    window.HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    const page = setup(member);
    await settle();
    const chip = document.createElement('button');
    chip.dataset['testid'] = 'branch-chip';
    document.body.append(chip);
    chip.focus();
    page.controller.gate = { reason: 'busy', operation: 'switch', remote: false, startedAt: Date.now() };
    page.controller.changed();
    await settle();
    const gate = document.querySelector<HTMLElement>('[data-testid="space-gate"]')!;
    expect(gate.hasAttribute('open')).toBe(true);
    expect(gate.style.opacity).toBe('0');
    expect(gate.textContent).toContain('本页正在切换分支');
    // 重绘换掉了芯片
    chip.remove();
    const redrawn = document.createElement('button');
    redrawn.dataset['testid'] = 'branch-chip';
    document.body.append(redrawn);
    page.controller.gate = null;
    page.controller.changed();
    await settle();
    expect(document.activeElement).toBe(redrawn);
    redrawn.remove();
  });
  it('moved：给出切回与放弃输入并跟随；跟随后的常驻提示可以点「知道了」', async () => {
    window.HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    const page = setup(member);
    await settle();
    page.controller.gate = { reason: 'moved', from: '调价', to: '补货' };
    page.controller.changed();
    await settle();
    const actions = [...document.querySelectorAll<HTMLElement>('[data-testid="space-gate-action"]')];
    expect(actions.map(node => node.dataset['action'])).toEqual(['switch-back', 'discard-follow']);
    expect(actions[0]!.textContent).toBe('切回「调价」');
    actions[0]!.click();
    await settle();
    expect(page.controller.resolveMoved).toHaveBeenCalledWith('back');
    page.controller.gate = null;
    page.controller.followed = '补货';
    page.controller.changed();
    await settle();
    const notice = page.host.querySelector<HTMLElement>('[data-testid="space-notice"]')!;
    expect(notice.dataset['kind']).toBe('followed');
    expect(notice.textContent).toContain('另一个标签页已切换到分支：补货');
    notice.querySelector<HTMLElement>('[data-testid="space-notice-dismiss"]')!.click();
    await settle();
    expect(page.host.querySelector('[data-testid="space-notice"]')).toBeNull();
  });
  it('mirror-dirty：写明本机副本需要修复、修改没有丢；没有「离开此空间」，出路是本机数据（ADMIN-US-250 AC#7，D-25）', async () => {
    window.HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    const page = setup(member);
    await settle();
    page.controller.gate = { reason: 'mirror-dirty' };
    page.controller.changed();
    await settle();
    const gate = document.querySelector<HTMLElement>('[data-testid="space-gate"]')!;
    expect(gate.textContent).toContain('本机副本需要修复，修改没有丢');
    const actions = [...gate.querySelectorAll<HTMLElement>('[data-testid="space-gate-action"]')];
    expect(actions.map(node => node.dataset['action'])).toEqual(['local-data']);
    expect(actions[0]!.textContent).toBe('本机数据（未同步）');
    actions[0]!.click();
    await settle();
    expect(page.route.navigate).toHaveBeenLastCalledWith('/local');
  });
});

describe('打字期间的重绘', () => {
  it('在上下文区的输入框里打字时收到变化先不重绘；焦点离开输入框之后补上', async () => {
    vi.useFakeTimers();
    h.state.sharedInput = true;
    const { controller, host } = setup(member);
    await vi.advanceTimersByTimeAsync(0);
    const input = host.querySelector<HTMLInputElement>('input[aria-label="分支名称"]')!;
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
    const { controller, host } = setup(member);
    await vi.advanceTimersByTimeAsync(0);
    const input = host.querySelector<HTMLInputElement>('input[aria-label="分支名称"]')!;
    const press = [...host.querySelectorAll('button')].find(node => node.textContent === '新建分支')!;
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
    route.go('/notifications');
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
    route.go('/notifications');
    h.openNotice!({ id: 'n1', prId: 'p1', threadId: 'th1' } as Notice);
    controller.changed();
    await settle();
    route.go('/history');
    expect(prs.focusThread).toBeNull();
  });
});

describe('空间实体页报来的未保存输入（ADMIN-US-238）', () => {
  it('报 true 时控制器拦下推送与切换、挂离开提示；报 false 或卸载后撤下；卸载之后的报告不再算数', async () => {
    const add = vi.spyOn(window, 'addEventListener');
    const remove = vi.spyOn(window, 'removeEventListener');
    const { controller, dispose } = setup(member);
    await settle();
    reportSpaceUnsaved(true);
    expect(controller.unsavedInput).toBe(true);
    expect(add).toHaveBeenCalledWith('beforeunload', expect.any(Function));
    reportSpaceUnsaved(false);
    expect(controller.unsavedInput).toBe(false);
    expect(remove).toHaveBeenCalledWith('beforeunload', expect.any(Function));
    reportSpaceUnsaved(true);
    dispose();
    controller.unsavedInput = false;
    reportSpaceUnsaved(true);
    expect(controller.unsavedInput).toBe(false);
  });
});

describe('待确认的请求', () => {
  it('期限内按原幂等键确认或重试；超过回执保留期后可以重新发送或放弃', async () => {
    const { controller, host, route } = setup(controller => {
      member(controller);
      controller.pending.mockReturnValue({ workspace: teamA, command: {}, createdAt: 1 });
    });
    const button = (name: string) => [...host.querySelectorAll('button')].find(node => node.textContent === name);
    // 一个部署一个工作台：提示不再写所属空间，确认前不用先换地址（ADMIN-US-237）
    expect(host.textContent).toContain('上次请求还没有得到确认');
    expect(host.textContent).not.toContain('空间');
    button('确认或重试上次请求')!.click();
    await settle();
    expect(route.navigate).not.toHaveBeenCalled();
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
