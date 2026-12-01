import { CollaborationError, type Notice, type Records, type SchemaManifest } from '../model.js';
import { adminView } from './admin-view.js';
import { branchBehind, branchContext, branchDiverged } from './branch-context.js';
import { canManage, pageHeader, type CollaborationView, type HeaderActions } from './chrome.js';
import type { WorkspaceEntry } from './controller.js';
import type { Disclosures } from './disclosure.js';
import { alert, button, closeModals, element, emptyState, modalActions } from './elements.js';
import { FormDrafts } from './form-drafts.js';
import { historyView } from './history-view.js';
import { parseInvitationLink } from './invitation-link.js';
import { useLabels, type CollaborationLabels } from './labels.js';
import { notificationsView } from './notifications-view.js';
import { prepareOfflineShell } from './offline-shell.js';
import { PullRequestView } from './pr-view.js';
import { authSession, type AuthSession } from './session.js';
import {
  encodeSpaceId,
  sameSpace,
  SpaceLocations,
  spacePath,
  type SpaceKey,
  type SpaceSection
} from './space-directory.js';
import { focusOpenForm, registerSpaceLeaveGuard, registerSpaceUnsavedSink, spaceUnsavedPath } from './space-leave.js';
import type { SpaceOperation } from './space-lock.js';
import { mountSpaceUnavailable, type SpaceUnavailableReason } from './space-unavailable.js';
import { defaultSyncWorkbench } from './sync-workbench.js';
import type { TaskEntry } from './task-ledger.js';
import { taskView, type TaskPrActions } from './task-view.js';
import type { TeamDatabaseFactory } from './team-database.js';
import { offlineTasks, teamPicker, type TeamPickerActions } from './team-picker.js';
import { tx, useTranslation, type Translate } from './translate.js';
import { UnsavedInput } from './unsaved-input.js';
import { importEntry, importPreview, noTaskNotice } from './workspace-view.js';
/** 挂载协作界面时的选项；三端应用传入的内容对称。 */
/** 本页自己的独占段：遮罩立即挡住，过这么久才显出来（ADMIN-US-250）。 */
const ownGateRevealMs = 400;

export interface CollaborationOptions {
  /** 协作 HTTP 接口的路径前缀，默认 `/collaboration-api`（开发与预览服务器把它代理到真实服务端）。 */
  apiBase?: string;
  /** 应用的全局登录会话，默认 `authSession(apiBase)`；登录与退出在全局登录页与顶栏账号菜单里，团队协作只跟随它的身份。 */
  session?: AuthSession;
  /** 会话失效时页面上「去登录」的去处（应用跳到登录页，并记下回到这里的地址）。 */
  signIn?: () => void;
  /** 应用的翻译函数，入参是 `collaboration.<中文原文>` 形式的消息键与占位符取值；不传则直接显示中文原文。 */
  translate?: Translate;
  /** 订阅应用的语言切换，收到通知后重新渲染；返回取消订阅函数，卸载界面时调用。 */
  subscribeLanguage?: (listener: () => void) => () => void;
  /**
   * 读取本机数据里属于空间数据模式清单的全部记录，供「从本机数据导入…」使用；不传则不显示该入口。
   * `schema` 是当前工作区的清单（决定读哪些实体与字段）。只读取，不修改匿名库。
   */
  importAnonymous?: (schema: SchemaManifest) => Promise<Records>;
  /** 实体与字段在只读面板（共享数据、提交、候选与导入预览）上的标签（中文原文，经词条表翻译）；不传则实体显示实体名、字段显示清单里声明的显示名。 */
  labels?: CollaborationLabels;
  /**
   * 团队库工厂（ADMIN-US-221）：按「用户 × 团队 × 应用」返回尚未初始化的 RxDB，约定见 {@link TeamDatabaseFactory}。
   * 协作包在第一次打开任务时打开它（装上 working-tree 并在空库上启用），切换团队、退出或锁定时关闭。
   */
  createTeamDatabase: TeamDatabaseFactory;
  /**
   * 路由（ADMIN-US-237）：空间与分区来自地址。界面里进入空间、换分区与选中变更请求都经它导航，
   * 地址变了再按新地址重绘；空间为 null 是空间列表页。
   */
  route: CollaborationRoute;
}

/** 地址解析出的位置（ADMIN-US-237）。 */
export interface SpaceRouteState {
  /** 地址里的空间；空间列表页为 null */
  readonly space: SpaceKey | null;
  /** 空间子树里的分区；空间列表页时不读 */
  readonly section: SpaceSection;
  /** `changes/:id` 里的变更请求标识 */
  readonly changeId: string | null;
}

/** 应用交给协作界面的路由：读当前位置、订阅地址变化、导航到站内地址。 */
export interface CollaborationRoute {
  readonly current: () => SpaceRouteState;
  readonly subscribe: (listener: () => void) => () => void;
  readonly navigate: (path: string) => void;
}

/** 遮罩上写明的动作名（ADMIN-US-250 占用表）。 */
const gateOperations: Readonly<Record<SpaceOperation | 'push', string>> = {
  pull: '拉取',
  switch: '切换分支',
  enter: '进入空间',
  import: '从本机数据导入',
  push: '推送'
};

/** 分区与界面内视图的对应。 */
const sectionViews: Readonly<Record<SpaceSection, CollaborationView>> = {
  // 实体页：协作界面只渲染实体页上方的上下文区（ADMIN-US-238）
  entities: 'workspace',
  changes: 'prs',
  history: 'history',
  notifications: 'notifications',
  members: 'members'
};

/** 一次重绘里各区域的内容：顶栏、提示、左栏与主栏。 */
interface Regions {
  top: HTMLElement[];
  aside: HTMLElement[];
  main: HTMLElement[];
}

/**
 * 三端共享的协作界面，所有用户内容均通过文本节点渲染。
 *
 * @remarks
 * 空间与分区来自地址（ADMIN-US-237）。页面结构：吸顶的页头（标题、当前空间名、在线成员与刷新）、提示条，以及内容区。
 * 未登录时内容区是登录提示；空间列表页是空间卡片与接受邀请；进入空间后按分区：实体页上方的上下文区（左栏「我的分支」，主栏是
 * 分支状态条，ADMIN-US-238；实体页本身由应用在空间子树里渲染）、变更请求、历史与审计、通知与成员。各区域每次变化整块重绘。
 *
 * 空间实体页经轻量入口报告对话框里还没保存的输入（`reportSpaceUnsaved`）：有的时候分支状态里另起一行标出，离开页面前浏览器提示，
 * 推送、切换与离开空间都被拦下。
 * @param host 承载界面的容器元素；卸载时会清空其内容。
 * @param options 团队库工厂、路由，以及接口前缀、翻译与匿名数据导入等可选项。
 * @returns 卸载函数：移除全部监听、关闭还开着的对话框并清空容器；控制器由同步工作台内核持有（ADMIN-US-227），不随界面释放。
 */
export function mountCollaboration(host: HTMLElement, options: CollaborationOptions): () => void {
  useTranslation(options.translate);
  useLabels(options.labels);
  const apiBase = options.apiBase ?? '/collaboration-api';
  const session = options.session ?? authSession(apiBase);
  // 控制器由应用级的同步工作台内核持有（ADMIN-US-227）：初始化、联网监听与退出拦截都在内核里，页面卸载只卸界面。
  // 团队库的身份取自全局会话、主体是作用域里的用户；会话换了人时按会话失效处理（ADMIN-US-222），
  // 授权快照经全局会话的同一个客户端读（ADMIN-US-224）。
  const workbench = defaultSyncWorkbench(apiBase, session);
  workbench.registerTeamDatabaseFactory(options.createTeamDatabase);
  const controller = workbench.controller();
  const formDrafts = new FormDrafts(host);
  host.addEventListener('input', formDrafts.remember);
  host.addEventListener('change', formDrafts.remember);
  const frame = element('div', '', 'mx-auto flex w-full max-w-[96rem] flex-col gap-4 px-4 pb-6 md:px-6');
  const top = element('div');
  const alerts = element('div', '', 'flex flex-col gap-3 empty:hidden');
  const body = element('div');
  body.id = 'collaboration-panel';
  const aside = element('aside', '', 'flex min-w-0 flex-col gap-4');
  const main = element('div', '', 'flex min-w-0 flex-col gap-4');
  const mainTop = element('div', '', 'flex min-w-0 flex-col gap-4 empty:hidden');
  main.append(mainTop);
  body.append(aside, main);
  frame.append(top, alerts, body);
  host.className = 'collaboration page-host group overflow-auto';
  host.replaceChildren(frame);
  let busy = 0;
  let disposed = false;
  /** 当前地址与它对应的分区（ADMIN-US-237：空间与分区来自地址）。 */
  let route = options.route.current();
  let view: CollaborationView = sectionViews[route.section];
  const render = () => {
    if (!disposed) renderPage();
  };
  /**
   * 空间实体页里未保存的输入（ADMIN-US-238）：实体页经轻量入口报上来，同步给控制器（它据此拦下推送与切换）、
   * 有输入时挂离开提示，并重绘分支状态。
   */
  const unsaved = new UnsavedInput(window, dirty => {
    controller.unsavedInput = dirty;
    render();
  });
  const unregisterUnsaved = registerSpaceUnsavedSink(unsaved.open());
  /** 打开着的分支与所在空间的标识：比较一次操作前后有没有换分支、换空间。 */
  const taskKey = () => {
    const task = controller.task;
    return task ? `${task.context.taskId}|${task.branchId}` : '';
  };
  const spaceKey = () => (controller.workspace ? encodeSpaceId(controller.workspace) : '');
  const perform = async (work: () => Promise<unknown>) => {
    busy++;
    host.setAttribute('aria-busy', 'true');
    const task = taskKey();
    const space = spaceKey();
    try {
      await work();
      // 在同一个空间里打开了另一条分支（新建、打开、从历史恢复、另存、导入）：在线时回到实体页，分支面板与状态条在它上方；
      // 进入空间时回到原来的分支（换了空间）不跳，留在地址指向的页面
      if (taskKey() && taskKey() !== task && spaceKey() === space && controller.snapshot) view = 'workspace';
    } catch (error) {
      await controller.failure(error);
    } finally {
      busy--;
      host.setAttribute('aria-busy', String(busy > 0));
      render();
    }
  };
  const disclosures: Disclosures = { isOpen: key => formDrafts.isOpen(key), reveal: render };
  const prs = new PullRequestView(controller, perform, render, disclosures);
  /** 回到工作区并清掉 PR 的选中状态。 */
  const leavePr = () => {
    prs.selected = null;
    prs.selectedRecord = null;
    view = 'workspace';
  };
  /** 通知要定位的讨论线程属于哪个 PR：离开这个 PR 的讨论就不再定位。 */
  let focusPr: string | null = null;
  /** 上一次重绘的账号 × 团队 × 应用：变了，PR 的选中状态就属于上一个上下文。 */
  let renderedContext = '';
  /** 换团队或换上下文（含重新进入同一个团队）：成功之后回到工作区；被拦下或失败时界面上下文不动。 */
  const switchContext = (work: () => Promise<void>) =>
    perform(async () => {
      await work();
      leavePr();
    });
  /** 进入空间的地址：上次在这个空间停留的页面，没有则第一个页面。 */
  const entryOf = (space: SpaceKey) =>
    controller.user ? new SpaceLocations(window.localStorage, controller.user.id).entry(space) : spacePath(space);
  /** 正在接受邀请：控制器随之进入新空间，这期间地址还停在空间列表页，不能因此离开空间（见 {@link enterRoute}）。 */
  let accepting = false;
  const acceptInvitation = async (link: string) => {
    const invite = parseInvitationLink(link);
    accepting = true;
    try {
      await controller.acceptInvitation(invite.teamId, invite.appId, invite.id, invite.token);
    } finally {
      accepting = false;
    }
    leavePr();
    history.replaceState(null, '', location.pathname);
    controller.notify('邀请已接受', 'success');
    options.route.navigate(spacePath(invite));
  };
  const pickerActions: TeamPickerActions = {
    perform,
    // 进入空间由地址驱动：导航到它的地址，地址变了再进入
    selectWorkspace: async (workspace: WorkspaceEntry) => options.route.navigate(entryOf(workspace)),
    openOffline: (entry: TaskEntry) =>
      switchContext(async () => {
        await controller.openOffline(entry);
        options.route.navigate(spacePath(entry.context));
      }),
    acceptInvitation
  };
  const headerActions: HeaderActions = { perform };
  /** 正在进入的空间（空间标识）：同一个空间的进入不重复发起。 */
  let entering: string | null = null;
  /** 这个界面里已经进入过的当前空间：它随后不可访问了就去空间列表页，而不是显示无权访问页。 */
  let entered: SpaceKey | null = null;
  /**
   * 让控制器跟上地址里的空间：在空间列表页时离开当前空间；地址里的空间在可访问的清单里、又不是当前空间时进入它。
   * 清单还没读到（离线、初始化中）时什么都不做，读到之后的变化会再走到这里。
   */
  const enterRoute = () => {
    const target = route.space;
    if (!controller.user) return;
    if (!controller.online) {
      enterOffline(target);
      return;
    }
    // 刚才还在这个空间里、现在它不在可访问的清单里了（被移出、失去查看权）：去空间列表页，原因由提示说明（ADMIN-US-233 的去向）
    if (target && entered && sameSpace(entered, target) && unreachable()) {
      entered = null;
      queueMicrotask(() => options.route.navigate('/s'));
      return;
    }
    if (!target) {
      if (controller.workspace && !accepting) void perform(() => controller.leaveWorkspace());
      return;
    }
    if (controller.workspace && sameSpace(controller.workspace, target)) return;
    if (controller.spaceLocksMissing) return;
    const entry = controller.workspaces.find(workspace => sameSpace(workspace, target));
    const key = entry ? encodeSpaceId(entry) : null;
    if (!entry || entering === key) return;
    entering = key;
    // 换了上下文的那次重绘按地址取分区与选中态（见 renderPage）
    void perform(() => controller.selectWorkspace(entry)).finally(() => {
      if (entering === key) entering = null;
    });
  };
  /**
   * 离线时按地址进入空间（ADMIN-US-237 AC#5）：此设备载入过的空间不访问网络打开它的库；没载入过的由页面说明首次进入需要联网。
   */
  const enterOffline = (target: SpaceKey | null) => {
    if (!target || (controller.workspace && sameSpace(controller.workspace, target))) return;
    if (!controller.spaceLoadedOnDevice(target)) return;
    const key = encodeSpaceId(target);
    if (entering === key) return;
    entering = key;
    void perform(() => controller.enterSpaceOffline(target)).finally(() => {
      if (entering === key) entering = null;
    });
  };
  /** 分区与变更请求的选中态按地址取：地址变了、或换了空间之后。 */
  const fromRoute = () => {
    view = sectionViews[route.section];
    const id = route.section === 'changes' ? route.changeId : null;
    if (id === prs.selected) return;
    if (id) prs.show(id);
    else {
      prs.selected = null;
      prs.selectedRecord = null;
    }
  };
  /** 地址变了：按新地址换分区与选中的变更请求，再让控制器跟上空间。 */
  const applyRoute = () => {
    route = options.route.current();
    fromRoute();
    enterRoute();
    render();
  };
  /** 地址里的空间不在可访问的清单里（清单已在线读到）：无权访问或空间不存在。 */
  const unreachable = () => {
    const target = route.space;
    return (
      !!target && controller.directoryLoaded && !controller.workspaces.some(workspace => sameSpace(workspace, target))
    );
  };
  /** 不可进入页：同一种原因在重绘之间复用同一个元素，换原因或离开时卸载。 */
  let unavailable: { reason: SpaceUnavailableReason; node: HTMLElement; dispose: () => void } | undefined;
  /** 空间的遮罩（ADMIN-US-250）与它对应的状态。 */
  let gateNode: HTMLDialogElement | undefined;
  let gateKey = '';
  /** 遮罩打开前有焦点的元素（撤遮罩时还回去）。 */
  let gateReturn: { node: HTMLElement | null; testid: string | null } | undefined;
  /** 本页自己的动作：遮罩立即挡住，过一会儿才显出来。 */
  let gateReveal: ReturnType<typeof setTimeout> | undefined;
  const unavailablePage = (reason: SpaceUnavailableReason): HTMLElement => {
    if (unavailable?.reason === reason) return unavailable.node;
    unavailable?.dispose();
    const node = element('div');
    const dispose = mountSpaceUnavailable(node, {
      reason,
      actions: {
        toSpaces: () => options.route.navigate('/s'),
        signIn: () => options.signIn?.(),
        retry: () => void perform(() => controller.retrySpaceLoad())
      }
    });
    unavailable = { reason, node, dispose };
    return node;
  };
  const dropUnavailable = () => {
    unavailable?.dispose();
    unavailable = undefined;
  };
  /** 已交给离线外壳缓存过的空间库：空间库打开之后才懒加载的资源（sqlite-wasm 等）也要缓存，离线冷启动才打得开。 */
  let offlinePrepared: unknown;
  const prepareOffline = () => {
    const database = controller.teamDatabase();
    if (!database || database === offlinePrepared) return;
    offlinePrepared = database;
    refreshOfflineShell();
  };
  /** 焦点在面板的输入控件里：用户正在打字，整块重绘会打断输入。 */
  const typing = () => {
    const active = document.activeElement;
    return !!active && host.contains(active) && active.matches('input, select, textarea');
  };
  /** 打字期间收到变化、跳过了重绘：焦点离开输入控件之后补上，免得面板停在过期的画面上。 */
  let stale = false;
  /** 指针按着：这次失焦多半由点击引起，补的重绘等点击落定再做，免得换掉正被点击的按钮。 */
  let pressing = false;
  const change = () => {
    enterRoute();
    prepareOffline();
    if (controller.user && !busy && typing()) {
      stale = true;
      return;
    }
    render();
  };
  const catchUp = () => {
    if (stale && !pressing && !typing()) render();
  };
  // 失焦时焦点还没落到下一个控件上：等这一轮事件处理完再看
  const leaveInput = () => setTimeout(catchUp);
  const press = () => {
    pressing = true;
  };
  // pointerup 与随后的 click 在同一个任务里派发：下一个任务里点击已经落定
  const release = () =>
    setTimeout(() => {
      pressing = false;
      catchUp();
    });
  controller.addEventListener('change', change);
  host.addEventListener('focusout', leaveInput);
  host.addEventListener('pointerdown', press);
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', release);
  /** 点在下拉之外即收起（团队切换、在线成员）。 */
  const closeMenus = (event: Event) => {
    for (const menu of host.querySelectorAll<HTMLDetailsElement>('details.dropdown[open]'))
      if (!(event.target instanceof Node && menu.contains(event.target))) menu.open = false;
  };
  /** Esc 收起展开着的下拉，焦点回到它的开关上。 */
  const escapeMenus = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    for (const menu of host.querySelectorAll<HTMLDetailsElement>('details.dropdown[open]')) {
      menu.open = false;
      menu.querySelector<HTMLElement>(':scope > summary')?.focus();
    }
  };
  document.addEventListener('click', closeMenus);
  host.addEventListener('keydown', escapeMenus);
  function renderPage() {
    stale = false;
    const context = JSON.stringify([controller.user?.id, controller.workspace?.teamId, controller.workspace?.appId]);
    if (context !== renderedContext) {
      renderedContext = context;
      // 换了账号或空间：上一个上下文的选中态作废，按地址重新取
      prs.selected = null;
      prs.selectedRecord = null;
      fromRoute();
    }
    if (view === 'members' && !canManage(controller)) view = 'workspace';
    // 在线状态经 Realtime Presence 上报当前查看的 PR 与记录（只在 PR 分区里），只在变化时发送，不调用命令接口
    controller.trackPresence(view === 'prs' ? prs.selected : null, view === 'prs' ? prs.selectedRecord : null);
    formDrafts.rememberDisclosures();
    const disclosure = formDrafts.focusedDisclosure();
    const active = document.activeElement;
    const typed = active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement ? active : null;
    const focusLabel = typed ? typed.getAttribute('aria-label') : null;
    const selection = typed?.selectionStart ?? null;
    const layout = regions();
    // 实体页上方的上下文区只占它需要的高度，下面是应用的实体页（ADMIN-US-238）；其余分区占满页面
    const inSpace = !!route.space && !!controller.workspace && sameSpace(controller.workspace, route.space);
    const contextArea = inSpace && view === 'workspace' && (!!controller.snapshot || !controller.online);
    host.className =
      contextArea ?
        'collaboration group max-h-[45vh] shrink-0 overflow-auto'
      : 'collaboration page-host group overflow-auto';
    host.dataset['section'] = contextArea ? 'entities' : view;
    top.className =
      'sticky top-0 z-20 -mx-4 flex flex-col gap-3 border-b border-base-300 bg-base-100/95 px-4 py-4 backdrop-blur md:-mx-6 md:px-6';
    top.replaceChildren(...layout.top);
    alerts.replaceChildren(...notices());
    aside.replaceChildren(...layout.aside);
    mainTop.replaceChildren(...layout.main);
    aside.hidden = !layout.aside.length;
    body.className =
      layout.aside.length ? 'grid items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]' : 'flex flex-col gap-4';
    if (prs.focusThread) focusThread(prs.focusThread);
    formDrafts.restore(
      JSON.stringify([
        controller.user?.id,
        controller.workspace?.teamId,
        controller.workspace?.appId,
        controller.task?.context.taskId,
        prs.selected
      ]),
      JSON.stringify([controller.user?.id, controller.workspace?.teamId, controller.workspace?.appId])
    );
    if (focusLabel) restoreFocus(focusLabel, selection);
    if (disclosure) formDrafts.focusDisclosure(disclosure);
    reconcileRoute();
    renderGate();
  }
  /**
   * 界面里换了分区或选中的变更请求（打开任务、点开通知、建好变更请求、没有成员管理权时回到第一个页面）：
   * 把地址带过去。导航放到下一个微任务，免得在这次重绘里重入。
   */
  function reconcileRoute() {
    const target = route.space;
    const current = controller.workspace;
    if (!target || !controller.snapshot || !current || !sameSpace(current, target)) return;
    const desired =
      view === 'prs' ?
        prs.selected ?
          `changes/${prs.selected}`
        : 'changes'
      : sectionOf(view);
    const shown = route.section === 'changes' && route.changeId ? `changes/${route.changeId}` : route.section;
    if (desired !== shown) queueMicrotask(() => options.route.navigate(spacePath(target, desired)));
  }
  /** 按登录状态与地址决定各区域的内容。 */
  function regions(): Regions {
    const top = [pageHeader(controller, headerActions)];
    const empty = { aside: [] };
    if (!controller.user) {
      // 离线打开空间地址、身份已过期：说明需要联网重新登录，登录入口离线时停用（ADMIN-US-237 AC#5）
      if (route.space && !controller.online) return { ...empty, top: [], main: [unavailablePage('locked')] };
      return { ...empty, top, main: [signedOut()] };
    }
    if (!route.space) {
      dropUnavailable();
      return { ...empty, top, main: [teamPicker(controller, pickerActions)] };
    }
    if (unreachable()) return { ...empty, top: [], main: [unavailablePage('no-access')] };
    // 浏览器不支持空间级协调（Web Locks、BroadcastChannel）：不进入空间（ADMIN-US-250）
    if (controller.spaceLocksMissing) return { ...empty, top: [], main: [unavailablePage('locks-unavailable')] };
    const current = controller.workspace;
    const here = !!controller.snapshot && !!current && sameSpace(current, route.space);
    if (here) entered = route.space;
    // 首次载入失败：停在载入失败页，给出重试；载入中不显示任何记录（ADMIN-US-237 AC#2）
    if (here && controller.spaceLoadFailed) return { ...empty, top: [], main: [unavailablePage('load-failed')] };
    dropUnavailable();
    if (here && controller.spaceLoading)
      return {
        ...empty,
        top,
        main: [emptyState('refresh-cw', '正在载入空间…', '此设备第一次进入这个空间，正在载入主干')]
      };
    if (!here) {
      if (!controller.online) return offlineRegions(route.space, top);
      return { ...empty, top, main: [emptyState('refresh-cw', '正在进入空间…')] };
    }
    if (view === 'workspace') {
      const read = options.importAnonymous;
      // 新建、打开与切换分支在顶栏分支芯片的下拉里（ADMIN-US-249），上下文区只留上下文条、当前分支的操作与「从本机数据导入…」。
      // 「主干」位置（未命名的工作分支）没有操作条：直接在实体页编辑，保存即得名；没有编辑权限的成员由实体页上方常驻的只读说明负责，
      // 上下文区不再重复；还没有位置（离线时分支已锁定）时引导打开分支
      const named = controller.task && controller.task.nameSource !== 'unnamed';
      const idle = !controller.task && controller.permits('edit') ? [noTaskNotice()] : [];
      const branch = workbench.state.branch;
      const context = branchContext(branch);
      const behind =
        branch && branchBehind(branch, () => void perform(() => controller.switchBranch(null, branch.unpushed)));
      const diverged = branchDiverged(workbench.state.attention, controller.task?.context.taskId ?? null);
      // 位置确定之前（进入空间的独占段还在进行）不给导入入口：导入要落在确定的分支上，遮罩也会盖住刚打开的预览
      const importing =
        read && controller.task && controller.permits('edit') && controller.online ?
          [importEntry(() => perform(() => importPreview(controller, perform, read)))]
        : [];
      const main = [
        ...(context ? [context] : []),
        ...(behind ? [behind] : []),
        ...(diverged ? [diverged] : []),
        ...(named ? [taskView(controller, perform, taskPr())] : idle),
        ...importing
      ];
      return { top, aside: [], main };
    }
    const content = {
      prs: () => prs.view(),
      history: () => historyView(controller, perform, disclosures),
      notifications: () => notificationsView(controller, perform, openNotice),
      members: () => adminView(controller, perform)
    }[view]();
    return { ...empty, top, main: [content] };
  }
  /**
   * 离线时的空间页（ADMIN-US-237 AC#5）：载入过的空间进入后，实体页上方是打开着的分支的状态条，或此设备上这个空间里离线可继续的分支；
   * 没载入过的空间说明首次进入需要联网。
   */
  function offlineRegions(space: SpaceKey, top: HTMLElement[]): Regions {
    const inside = !!controller.workspace && sameSpace(controller.workspace, space);
    if (!inside && !controller.spaceLoadedOnDevice(space))
      return { aside: [], top: [], main: [unavailablePage('offline-first-entry')] };
    dropUnavailable();
    if (!inside) return { aside: [], top, main: [emptyState('refresh-cw', '正在进入空间…')] };
    if (controller.task) return { aside: [], top, main: [taskView(controller, perform)] };
    const drafts = controller.offlineDrafts.filter(entry => sameSpace(entry.context, space));
    return { aside: [], top, main: drafts.length ? [offlineTasks(drafts, pickerActions)] : [] };
  }
  /** 会话失效或已退出（应用的路由随后会带到登录页）：说明并提供「去登录」。 */
  function signedOut(): HTMLElement {
    const actions =
      options.signIn ? [button('去登录', options.signIn, false, { tone: 'primary', icon: 'log-in' })] : [];
    return emptyState('lock', '登录后进入团队空间', '登录状态已失效或已退出，重新登录后回到这里。', actions);
  }
  function dismissMessage() {
    controller.notify('');
    render();
  }
  /** 任务状态条里的 PR 入口：已有进行中的 PR 就去查看，否则在任务有同步过的提交、且有编辑权限时可以创建。 */
  function taskPr(): TaskPrActions {
    const task = controller.task!;
    const data = controller.snapshot!;
    const open = data.prs.find(pr => pr.taskId === task.context.taskId && ['draft', 'review'].includes(pr.status));
    // 任务已有同步到服务端的提交时才可建 PR；远端头还是共享分支根，就是从空分支起步、一次都没同步过
    const ready = task.remoteHead !== data.root && controller.permits('edit');
    return {
      openPr: open && { id: open.id, title: open.title },
      showPr: id => {
        prs.show(id);
        view = 'prs';
        render();
      },
      createPr:
        ready ?
          () =>
            prs.openCreate({ id: task.context.taskId, name: task.name, remoteHead: task.remoteHead }, () => {
              view = 'prs';
            })
        : undefined
    };
  }
  /** 点开一条通知：切到 PR 分区并选中它，有讨论线程时打开讨论并定位，否则打开检查。 */
  function openNotice(notice: Notice) {
    prs.show(notice.prId, notice.threadId ? 'discussion' : 'checks');
    prs.focusThread = notice.threadId;
    focusPr = notice.prId;
    prs.filter = 'all';
    view = 'prs';
  }
  /**
   * 滚动到通知要定位的讨论线程。线程要等 PR 详情加载完才出现在讨论里：没找到就留到下一次重绘，
   * 离开这个 PR 的讨论才放弃。
   */
  function focusThread(threadId: string) {
    const thread = host.querySelector(`#thread-${CSS.escape(threadId)}`);
    thread?.scrollIntoView({ block: 'center' });
    if (thread || view !== 'prs' || prs.tab !== 'discussion' || prs.selected !== focusPr) prs.focusThread = null;
  }
  /**
   * 页头下方的提示：最近一条提示与待确认的请求。最近一条提示在未登录时也显示：
   * 初始化失败（离线时缓存授权已过期等）的原因只在这里。
   */
  function notices(): HTMLElement[] {
    const list: HTMLElement[] = [];
    if (controller.followed !== null) list.push(followedNotice(controller.followed));
    if (controller.message) list.push(alert(controller.message, controller.messageTone, dismissMessage));
    if (controller.user && controller.pending()) list.push(pendingView());
    return list;
  }
  /** 跟随另一个标签页换了位置之后的常驻提示（ADMIN-US-250 AC#1）。 */
  function followedNotice(branch: string): HTMLElement {
    const node = alert(tx('另一个标签页已切换到分支：{v0}', { v0: branch }), 'info');
    node.dataset['testid'] = 'space-notice';
    node.dataset['kind'] = 'followed';
    const dismiss = button('知道了', () => controller.dismissFollowed(), false, { tone: 'ghost', size: 'xs' });
    dismiss.dataset['testid'] = 'space-notice-dismiss';
    node.append(dismiss);
    return node;
  }
  /**
   * 空间的遮罩（ADMIN-US-250）：原生模态对话框，它之外的内容（含实体页的表单对话框与顶栏）都不可交互，表单的输入不动；Esc 不关闭。
   * `busy` 写明哪个动作、由谁发起、已进行多久，结束后自动消失；`moved` 给出切回与放弃输入并跟随两个出路。
   */
  function renderGate(): void {
    const gate = controller.gate;
    const key = gate ? JSON.stringify(gate) : '';
    if (key === gateKey) return;
    gateKey = key;
    closeGate();
    if (!gate) return;
    const dialog = element('dialog', '', 'modal');
    // 本页自己的短动作（切换分支常在几百毫秒内结束）不闪一下遮罩：照样立即挡住，只是晚一点显出来
    if (gate.reason === 'busy' && !gate.remote) {
      dialog.style.opacity = '0';
      gateReveal = setTimeout(() => (dialog.style.opacity = ''), ownGateRevealMs);
    }
    dialog.dataset['testid'] = 'space-gate';
    dialog.dataset['reason'] = gate.reason;
    dialog.addEventListener('cancel', event => event.preventDefault());
    const box = element('div', '', 'modal-box space-y-3');
    box.setAttribute('role', 'status');
    if (gate.reason === 'busy') {
      const by = gate.remote ? tx('另一个标签页') : tx('本页');
      box.append(
        element(
          'p',
          tx('{v0}正在{v1}，结束后自动恢复', { v0: by, v1: tx(gateOperations[gate.operation]) }),
          'font-medium',
          true
        )
      );
      const elapsed = element('p', '', 'text-sm text-base-content/70', true);
      elapsed.dataset['testid'] = 'space-gate-elapsed';
      const tick = () => {
        elapsed.textContent = tx('已进行 {v0} 秒', { v0: Math.floor((Date.now() - gate.startedAt) / 1000) });
      };
      tick();
      const timer = setInterval(() => (elapsed.isConnected ? tick() : clearInterval(timer)), 1000);
      box.append(elapsed);
    } else if (gate.reason === 'mirror-dirty') {
      box.append(
        element('p', '本机副本需要修复，修改没有丢', 'font-medium'),
        modalActions(gateAction(tx('离开此空间'), 'leave', async () => options.route.navigate('/s')))
      );
    } else {
      box.append(
        element(
          'p',
          tx('这张表单是在「{v0}」上打开的，另一个标签页已切到「{v1}」', { v0: gate.from, v1: gate.to }),
          'font-medium',
          true
        ),
        modalActions(
          gateAction(tx('切回「{v0}」', { v0: gate.from }), 'switch-back', () => controller.resolveMoved('back')),
          gateAction(tx('放弃输入并跟随'), 'discard-follow', () => controller.resolveMoved('follow'))
        )
      );
    }
    dialog.append(box);
    document.body.append(dialog);
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    gateReturn = { node: active, testid: active?.dataset['testid'] ?? null };
    dialog.showModal();
    gateNode = dialog;
  }
  /**
   * 撤遮罩并把焦点还回去：遮罩打开前有焦点的元素还在就还给它；被重绘换掉了（例如芯片）就还给同一标识的新元素。
   */
  function closeGate(): void {
    clearTimeout(gateReveal);
    if (!gateNode) return;
    gateNode.close();
    gateNode.remove();
    gateNode = undefined;
    const back = gateReturn;
    gateReturn = undefined;
    if (back?.node?.isConnected) back.node.focus();
    else if (back?.testid) document.querySelector<HTMLElement>(`[data-testid="${back.testid}"]`)?.focus();
  }
  function gateAction(text: string, action: string, run: () => Promise<void>): HTMLElement {
    const node = button(text, () => perform(run), false, {
      tone: action === 'switch-back' ? 'primary' : 'ghost',
      literal: true
    });
    node.dataset['testid'] = 'space-gate-action';
    node.dataset['action'] = action;
    return node;
  }
  /**
   * 上次未确认的请求：还在自动重试期限内时按原幂等键确认或重试；超过期限后回执可能已被服务端清理，
   * 无法再确认它是否生效，说明原因并由用户选择重新发送或放弃。
   */
  function pendingView() {
    const pending = controller.pending()!;
    const content = element('div', '', 'flex flex-wrap items-center justify-between gap-3');
    const actions = element('div', '', 'flex flex-wrap gap-2');
    /** 确认或重发之前先回到请求所属的空间：地址与控制器停在同一个空间（ADMIN-US-237）。 */
    const inItsSpace = (work: () => Promise<unknown>) =>
      perform(async () => {
        if (!route.space || !sameSpace(route.space, pending.workspace))
          options.route.navigate(entryOf(pending.workspace));
        await work();
      });
    if (!controller.pendingExpired()) {
      content.append(
        element(
          'p',
          tx('空间「{v0}」里的上次请求还没有得到确认：可以按原请求确认结果或重试', { v0: pending.workspace.name }),
          '',
          true
        )
      );
      actions.append(
        button('确认或重试上次请求', () => inItsSpace(() => controller.retryPending()), false, {
          tone: 'primary',
          icon: 'refresh-cw'
        })
      );
    } else {
      content.append(
        element(
          'p',
          tx('空间「{v0}」里的上次请求已超过回执保留期，无法确认是否已生效，请核对空间状态后重新发送或放弃', {
            v0: pending.workspace.name
          }),
          '',
          true
        )
      );
      actions.append(
        button('重新发送上次请求', () => inItsSpace(() => controller.resendPending()), false, { icon: 'send' }),
        button('放弃上次请求', () => perform(async () => controller.discardPending()), false, { tone: 'ghost' })
      );
    }
    content.append(actions);
    return alert(content, 'warning');
  }
  function restoreFocus(label: string, selection: number | null) {
    const candidates = [
      ...host.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[aria-label], textarea[aria-label]')
    ];
    const target = candidates.find(node => node.getAttribute('aria-label') === label);
    if (!target) return;
    target.focus({ preventScroll: true });
    // email、number 等类型的输入框不支持选区，调用 setSelectionRange 会抛错
    const selectable =
      target instanceof HTMLTextAreaElement || ['text', 'search', 'password', 'tel', 'url'].includes(target.type);
    if (selection !== null && selectable) target.setSelectionRange(selection, selection);
  }
  /** 重新把已加载的资源交给离线外壳缓存；进行中标记为未就绪，完成后标回就绪。 */
  function refreshOfflineShell() {
    host.dataset['offlineReady'] = 'false';
    void prepareOfflineShell()
      .then(() => {
        if (!disposed) host.dataset['offlineReady'] = 'true';
      })
      .catch(error => {
        if (!disposed) void controller.failure(error);
      });
  }
  enterRoute();
  render();
  const unsubscribeLanguage = options.subscribeLanguage?.(render);
  const unsubscribeRoute = options.route.subscribe(applyRoute);
  // 离开空间（换空间、去本机数据、后退）之前：编辑界面还有未保存的输入就拦下，提示先保存或取消并把焦点放回表单
  const unregisterLeave = registerSpaceLeaveGuard(pathname => {
    // 有未保存的输入时只放行留在那个实体页上的导航（只换查询参数）；去别的页面一律拦下，焦点回到打开着的表单
    if (!controller.unsavedInput || pathname === spaceUnsavedPath()) return true;
    void controller.failure(new CollaborationError('unsaved', '先在编辑界面里保存或取消未保存的输入'));
    focusOpenForm();
    return false;
  });
  refreshOfflineShell();
  return () => {
    disposed = true;
    closeGate();
    unsubscribeLanguage?.();
    unsubscribeRoute();
    unregisterLeave();
    dropUnavailable();
    document.removeEventListener('click', closeMenus);
    host.removeEventListener('keydown', escapeMenus);
    controller.removeEventListener('change', change);
    host.removeEventListener('focusout', leaveInput);
    host.removeEventListener('pointerdown', press);
    document.removeEventListener('pointerup', release);
    document.removeEventListener('pointercancel', release);
    host.removeEventListener('input', formDrafts.remember);
    host.removeEventListener('change', formDrafts.remember);
    // 撤下离开提示与未保存输入的接收：协作界面整个卸载了
    unregisterUnsaved();
    unsaved.close();
    closeModals();
    host.replaceChildren();
  };
}

/** 界面内视图对应的地址段（变更请求另带标识，由调用方处理）。 */
function sectionOf(view: CollaborationView): SpaceSection {
  return (Object.keys(sectionViews) as SpaceSection[]).find(section => sectionViews[section] === view)!;
}
