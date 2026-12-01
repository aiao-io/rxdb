import { CollaborationError, type Notice, type Records, type SchemaManifest } from '../model.js';
import { adminView } from './admin-view.js';
import { canManage, pageHeader, type CollaborationView, type HeaderActions } from './chrome.js';
import type { WorkspaceEntry } from './controller.js';
import type { Disclosures } from './disclosure.js';
import { alert, button, closeModals, element, emptyState } from './elements.js';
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
  parseSpacePath,
  sameSpace,
  SpaceLocations,
  spacePath,
  type SpaceKey,
  type SpaceSection
} from './space-directory.js';
import { registerSpaceLeaveGuard } from './space-leave.js';
import { mountSpaceUnavailable, type SpaceUnavailableReason } from './space-unavailable.js';
import { defaultSyncWorkbench } from './sync-workbench.js';
import type { TaskEntry } from './task-ledger.js';
import { taskView, type TaskPrActions } from './task-view.js';
import type { TeamDatabaseFactory } from './team-database.js';
import type { RenderTeamEditor } from './team-editor.js';
import { teamPicker, type TeamPickerActions } from './team-picker.js';
import { tx, useTranslation, type Translate } from './translate.js';
import { UnsavedInput } from './unsaved-input.js';
import { importPreview, noTaskNotice, sharedPanel, tasksPanel } from './workspace-view.js';
/** 挂载协作界面时的选项；三端应用传入的内容对称。 */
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
   * 读取匿名本机库里属于工作区数据模式清单的全部记录，供「预览匿名数据导入」使用；不传则不显示该入口。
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
  /** 任务的编辑界面（ADMIN-US-221 AC#4）：应用用模型驱动组件渲染团队库的实体列表与表单，约定见 {@link RenderTeamEditor}。 */
  renderEditor: RenderTeamEditor;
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

/** 分区与界面内视图的对应。 */
const sectionViews: Readonly<Record<SpaceSection, CollaborationView>> = {
  workspace: 'workspace',
  changes: 'prs',
  history: 'history',
  notifications: 'notifications',
  members: 'members'
};

/** 一次重绘里各区域的内容：顶栏、提示、左栏、主栏（编辑区上方与下方），以及编辑区是否显示。 */
interface Regions {
  top: HTMLElement[];
  aside: HTMLElement[];
  main: HTMLElement[];
  bottom: HTMLElement[];
  editor: boolean;
}

/**
 * 三端共享的协作界面，所有用户内容均通过文本节点渲染。
 *
 * @remarks
 * 页面结构：吸顶的顶栏（标题、团队切换、连接状态、在线成员与账号，进入团队后下面是分区页签）、提示条，以及内容区。
 * 未登录时内容区是居中的登录卡片；登录后还没进团队时是团队卡片与接受邀请；进入团队后按页签分为工作区（左栏「我的任务」，
 * 主栏是任务状态条、编辑区与共享数据）、数据 PR、历史与审计、通知与成员与权限。
 *
 * 除编辑区外，各区域每次变化整块重绘；编辑区交给应用的 `renderEditor`，在同一个任务打开期间保持不动，不随面板重绘而重建，
 * 切到其他页签时只隐藏、不卸载。任务切换、关闭或会话锁定时，先卸载编辑界面，控制器才切分支或关库；打开新任务时自动回到工作区。
 *
 * 编辑界面经 `reportDirty` 报告对话框里还没保存的输入（ADMIN-US-205 AC#5）：有的时候任务状态里另起一行标出，离开页面前浏览器提示，
 * 控制器拦下同步、切换与退出；会话失效引起的锁定拦不住，编辑界面随之卸载、输入丢弃，面板上说明这一点。
 * @param host 承载界面的容器元素；卸载时会清空其内容。
 * @param options 团队库工厂、编辑界面，以及接口前缀、翻译与匿名数据导入等可选项。
 * @returns 卸载函数：移除全部监听、卸载编辑界面、关闭还开着的对话框并清空容器；控制器由同步工作台内核持有（ADMIN-US-227），不随界面释放。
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
  const editorHost = element('section', '', 'min-w-0 rounded-box border border-base-300 bg-base-100 p-3 sm:p-4');
  const mainBottom = element('div', '', 'flex min-w-0 flex-col gap-4 empty:hidden');
  editorHost.hidden = true;
  main.append(mainTop, editorHost, mainBottom);
  body.append(aside, main);
  frame.append(top, alerts, body);
  host.className = 'collaboration page-host group overflow-auto';
  host.replaceChildren(frame);
  /** 正在显示的编辑界面：任务与分支组成的键，以及应用交回的卸载函数。 */
  let editor: { key: string; dispose: () => void } | undefined;
  let busy = 0;
  let disposed = false;
  /** 当前地址与它对应的分区（ADMIN-US-237：空间与分区来自地址）。 */
  let route = options.route.current();
  let view: CollaborationView = sectionViews[route.section];
  /** 这次重绘里编辑区是否该显示（工作区分区、或离线打开的任务）。 */
  let editorVisible = false;
  const render = () => {
    if (!disposed) renderPage();
  };
  /** 编辑界面里未保存的输入：报告改变状态时同步给控制器（它据此拦下同步与切换）并重绘任务状态。 */
  const unsaved = new UnsavedInput(window, dirty => {
    controller.unsavedInput = dirty;
    render();
  });
  /** 上一个编辑界面卸载时还有没保存的输入、随之丢弃了（会话失效引起的锁定拦不住）：面板上说明，直到再打开一个编辑界面。 */
  let discardedInput = false;
  const perform = async (work: () => Promise<unknown>) => {
    busy++;
    host.setAttribute('aria-busy', 'true');
    try {
      await work();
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
  const acceptInvitation = async (link: string) => {
    const invite = parseInvitationLink(link);
    await controller.acceptInvitation(invite.teamId, invite.appId, invite.id, invite.token);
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
    if (!controller.user || !controller.online) return;
    // 刚才还在这个空间里、现在它不在可访问的清单里了（被移出、失去查看权）：去空间列表页，原因由提示说明（ADMIN-US-233 的去向）
    if (target && entered && sameSpace(entered, target) && unreachable()) {
      entered = null;
      queueMicrotask(() => options.route.navigate('/s'));
      return;
    }
    if (!target) {
      if (controller.workspace) void perform(() => controller.leaveWorkspace());
      return;
    }
    if (controller.workspace && sameSpace(controller.workspace, target)) return;
    const entry = controller.workspaces.find(workspace => sameSpace(workspace, target));
    const key = entry ? encodeSpaceId(entry) : null;
    if (!entry || entering === key) return;
    entering = key;
    // 换了上下文的那次重绘按地址取分区与选中态（见 renderPage）
    void perform(() => controller.selectWorkspace(entry)).finally(() => {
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
  const showEditor = () => {
    editorHost.hidden = !editor || !editorVisible;
  };
  /** 编辑界面跟随打开着的任务：任务或分支变了先卸载旧的，再在同一个编辑区里渲染新的；打开新任务时回到工作区。 */
  const syncEditor = () => {
    const task = controller.task;
    const database = controller.teamDatabase();
    const key = task && database ? JSON.stringify([database.scope, task.context.taskId, task.branchId]) : '';
    if (editor?.key === key) return;
    // 先作废旧编辑界面的报告入口再卸载它：卸载时实体列表补报的 false 不再触发重绘，重绘会再走到这里
    if (unsaved.close()) discardedInput = true;
    controller.unsavedInput = false;
    editor?.dispose();
    editor = undefined;
    editorHost.replaceChildren();
    if (!task || !database) {
      showEditor();
      return;
    }
    discardedInput = false;
    // 离线打开的任务没有团队页，留在空间列表页之外的地址上；在线时打开任务回到分支分区
    if (controller.snapshot) view = 'workspace';
    editorVisible = true;
    const container = element('div');
    editorHost.append(container);
    editor = {
      key,
      dispose: options.renderEditor(container, {
        database: database.rxdb,
        task: { id: task.context.taskId, name: task.name },
        reportDirty: unsaved.open()
      })
    };
    showEditor();
    // 团队库打开之后才懒加载的资源（sqlite-wasm 等）也交给离线外壳缓存，离线冷启动才能打开这个任务
    refreshOfflineShell();
  };
  /** 焦点在编辑区之外的输入控件里：用户正在面板上打字，整块重绘会打断输入。 */
  const typing = () => {
    const active = document.activeElement;
    return (
      !!active && host.contains(active) && !editorHost.contains(active) && active.matches('input, select, textarea')
    );
  };
  /** 打字期间收到变化、跳过了重绘：焦点离开输入控件之后补上，免得面板停在过期的画面上。 */
  let stale = false;
  /** 指针按着：这次失焦多半由点击引起，补的重绘等点击落定再做，免得换掉正被点击的按钮。 */
  let pressing = false;
  const change = () => {
    enterRoute();
    syncEditor();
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
    syncEditor();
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
    const focusLabel = typed && !editorHost.contains(typed) ? typed.getAttribute('aria-label') : null;
    const selection = typed?.selectionStart ?? null;
    const layout = regions();
    top.className =
      'sticky top-0 z-20 -mx-4 flex flex-col gap-3 border-b border-base-300 bg-base-100/95 px-4 py-4 backdrop-blur md:-mx-6 md:px-6';
    top.replaceChildren(...layout.top);
    alerts.replaceChildren(...notices());
    aside.replaceChildren(...layout.aside);
    mainTop.replaceChildren(...layout.main);
    mainBottom.replaceChildren(...layout.bottom);
    aside.hidden = !layout.aside.length;
    body.className =
      layout.aside.length ? 'grid items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]' : 'flex flex-col gap-4';
    editorVisible = layout.editor;
    editorHost.setAttribute('aria-label', tx('编辑分支数据'));
    showEditor();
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
    const empty = { aside: [], bottom: [], editor: false };
    if (!controller.user) return { ...empty, top, main: [signedOut()] };
    if (!route.space) {
      dropUnavailable();
      return { ...empty, top, main: [teamPicker(controller, pickerActions)] };
    }
    if (unreachable()) return { ...empty, top: [], main: [unavailablePage('no-access')] };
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
      // 离线打开的本机任务：没有团队页，只有任务状态与编辑区
      if (controller.task) return { ...empty, top, main: [taskView(controller, perform)], editor: true };
      // 离线打开空间地址、还没打开分支：列出此设备上离线可继续的分支（ADMIN-US-237 步骤三之前沿用空间列表页的那一节）
      if (!controller.online) return { ...empty, top, main: [teamPicker(controller, pickerActions)] };
      return { ...empty, top, main: [emptyState('refresh-cw', '正在进入空间…')] };
    }
    if (view === 'workspace') {
      const read = options.importAnonymous;
      const aside =
        controller.permits('edit') ?
          [tasksPanel(controller, perform, read && (() => importPreview(controller, perform, read)))]
        : [];
      const main = controller.task ? [taskView(controller, perform, taskPr())] : [noTaskNotice(controller)];
      return { top, aside, main, bottom: [sharedPanel(controller)], editor: true };
    }
    const content = {
      prs: () => prs.view(),
      history: () => historyView(controller, perform, disclosures),
      notifications: () => notificationsView(controller, perform, openNotice),
      members: () => adminView(controller, perform)
    }[view]();
    return { ...empty, top, main: [content] };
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
   * 页头下方的提示：最近一条提示、丢弃输入的说明与待确认的请求。最近一条提示在未登录时也显示：
   * 初始化失败（离线时缓存授权已过期等）的原因只在这里。
   */
  function notices(): HTMLElement[] {
    const list: HTMLElement[] = [];
    if (controller.message) list.push(alert(controller.message, controller.messageTone, dismissMessage));
    if (discardedInput) {
      const notice = alert('编辑界面已关闭，其中还没保存的输入已丢弃', 'warning');
      notice.dataset['discardedInput'] = 'true';
      list.push(notice);
    }
    if (controller.user && controller.pending()) list.push(pendingView());
    return list;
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
    const target = candidates.find(node => node.getAttribute('aria-label') === label && !editorHost.contains(node));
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
    const from = route.space;
    const target = parseSpacePath(pathname)?.space;
    if (!from || (target && sameSpace(target, from)) || !controller.unsavedInput) return true;
    void controller.failure(new CollaborationError('unsaved', '先在编辑界面里保存或取消未保存的输入'));
    document.querySelector<HTMLElement>('dialog[open] input, dialog[open] textarea, dialog[open] select')?.focus();
    return false;
  });
  refreshOfflineShell();
  return () => {
    disposed = true;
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
    // 撤下离开提示：协作界面整个卸载了，编辑界面随之卸载
    unsaved.close();
    editor?.dispose();
    editor = undefined;
    closeModals();
    host.replaceChildren();
  };
}

/** 界面内视图对应的地址段（变更请求另带标识，由调用方处理）。 */
function sectionOf(view: CollaborationView): SpaceSection {
  return (Object.keys(sectionViews) as SpaceSection[]).find(section => sectionViews[section] === view)!;
}
