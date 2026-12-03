import { bindPersistentLayer } from '@ui-sdk/core';
import { CollaborationError, type Notice, type SchemaManifest } from '../model.js';
import { noSpaceAccess } from '../space-features.js';
import { branchBehind, branchContext } from './branch-context.js';
import { pageHeader, type CollaborationView } from './chrome.js';
import type { SpaceGate } from './controller.js';
import type { Disclosures } from './disclosure.js';
import { alert, button, closeModals, element, emptyState, modalActions } from './elements.js';
import { FormDrafts } from './form-drafts.js';
import { hintSlot } from './hints.js';
import { historyView } from './history-view.js';
import type { LocalRecords } from './import-anonymous.js';
import {
  leaveInvitationInAddress,
  mountInvitationCard,
  showInvitationInAddress,
  type InvitationCardActions
} from './invitation-card.js';
import { carriesInvitation } from './invitation-link.js';
import { invitationsView } from './invitations-view.js';
import { inviteView } from './invite-view.js';
import { useLabels, type CollaborationLabels } from './labels.js';
import { offerLocalImport } from './local-import-entry.js';
import { mountMainAction } from './main-action.js';
import { membersView } from './members-view.js';
import { mountMyChanges, myChangesPath } from './my-changes.js';
import { notificationsView } from './notifications-view.js';
import { appVersion, markOfflineReady, offlineReadyFor, prepareOfflineShell } from './offline-shell.js';
import { PullRequestView } from './pr-view.js';
import { protectionView } from './protection-view.js';
import { authSession, type AuthSession } from './session.js';
import { unpushedBranches } from './sign-out-confirm.js';
import {
  encodeSpaceId,
  localDataPath,
  sameSpace,
  spaceRouteGate,
  workbenchPath,
  type SpaceSection
} from './space-directory.js';
import { focusOpenForm, registerSpaceLeaveGuard, registerSpaceUnsavedSink, spaceUnsavedPath } from './space-leave.js';
import { spaceLoadingPage } from './space-loading.js';
import type { SpaceOperation } from './space-lock.js';
import { mountSpaceUnavailable, type SpaceUnavailableReason } from './space-unavailable.js';
import type { MobileSignal } from './sync-group.js';
import { defaultSyncWorkbench } from './sync-workbench.js';
import type { TaskEntry } from './task-ledger.js';
import { taskView } from './task-view.js';
import type { TeamDatabaseFactory } from './team-database.js';
import { invitationEntry, offlineTasks, type TeamPickerActions } from './team-picker.js';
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
   * 读取本机数据里属于工作台数据模式清单的全部记录与工作台里没有的实体（ADMIN-US-239），供「从本机数据导入…」使用；不传则不显示该入口。
   * `schema` 是当前工作台的清单（决定读哪些实体与字段）。只读取，不修改本机数据。
   */
  importAnonymous?: (schema: SchemaManifest) => Promise<LocalRecords>;
  /** 实体与字段在只读面板（共享数据、提交、候选与导入预览）上的标签（中文原文，经词条表翻译）；不传则实体显示实体名、字段显示清单里声明的显示名。 */
  labels?: CollaborationLabels;
  /**
   * 团队库工厂（ADMIN-US-221）：按「用户 × 团队 × 应用」返回尚未初始化的 RxDB，约定见 {@link TeamDatabaseFactory}。
   * 协作包在第一次打开任务时打开它（装上 working-tree 并在空库上启用），切换团队、退出或锁定时关闭。
   */
  createTeamDatabase: TeamDatabaseFactory;
  /**
   * 路由（ADMIN-US-237）：分区来自工作台路由（站点根下的段）。界面里换分区与选中变更请求都经它导航，地址变了再按新地址重绘；
   * 工作台不进地址（D-25），挂载即进入部署里唯一的工作台。
   */
  route: CollaborationRoute;
  /** 外壳的移动端判定（`workbenchShell.isMobile`）：「我的修改」页据它把左列表右详情改为上下切换（ADMIN-US-231）；不给时始终两栏。 */
  mobile?: MobileSignal;
  /**
   * 预取工作台路由的各懒加载路由（ADMIN-US-239）：依次 `import()`、不渲染。工作台库打开（首次载入完成）之后、交给离线外壳缓存之前调用，
   * 联网时没打开过的页面离线也打得开。三端各自列出自己的懒加载路由；不给时只缓存已加载的资源。
   */
  prefetch?: () => Promise<unknown>;
}

/** 地址解析出的位置（ADMIN-US-237）。 */
export interface SpaceRouteState {
  /** 工作台路由里的分区 */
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
  enter: '进入工作台',
  import: '从本机数据导入',
  push: '推送'
};

/** 已交付页面的分区与界面内视图的对应；清单里登记、页面尚未交付的分区由路由桥改去第一段（ADMIN-US-237）。 */
const sectionViews: Readonly<Partial<Record<SpaceSection, CollaborationView>>> = {
  // 实体页：协作界面只渲染实体页上方的上下文区（ADMIN-US-238）
  entities: 'workspace',
  'my-changes': 'my-changes',
  changes: 'prs',
  history: 'history',
  notifications: 'notifications',
  members: 'members',
  invite: 'invite',
  invitations: 'invitations',
  protection: 'protection'
};
/** 分区对应的界面内视图；没有页面的分区按实体页。 */
const viewOf = (section: SpaceSection): CollaborationView => sectionViews[section] ?? 'workspace';

/** 一次重绘里各区域的内容：顶栏、提示、左栏与主栏。 */
interface Regions {
  top: HTMLElement[];
  aside: HTMLElement[];
  main: HTMLElement[];
  /** 这一屏是工作台实体页上方的上下文区：首次保存的说明只在这里出现（ADMIN-US-240） */
  context?: boolean;
  /** 此刻可以从本机数据导入（ADMIN-US-239 的出现条件）：实体页的空态据此给出同一个入口（ADMIN-US-240） */
  importable?: boolean;
}

/**
 * 三端共享的协作界面，所有用户内容均通过文本节点渲染。
 *
 * @remarks
 * 分区来自工作台路由（ADMIN-US-237，D-25：一个部署一个工作台，挂载即进入部署里唯一的工作台）。页面结构：吸顶的页头（标题、
 * 在线成员与刷新）、提示条，以及内容区。未登录时内容区是登录提示；不是成员时是「还不是成员」页与接受邀请；进入工作台后按分区：
 * 实体页上方的上下文区（主栏是分支状态条，ADMIN-US-238；实体页本身由应用在工作台路由里渲染）、变更请求、历史与审计、通知与成员。
 * 各区域每次变化整块重绘。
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
  // 首次保存的说明（ADMIN-US-240）：常驻的区域，紧挨上下文条；不随上下文区重绘，读屏只读一次、焦点不丢
  const saveHint = hintSlot();
  main.append(saveHint.node, mainTop);
  body.append(aside, main);
  frame.append(top, alerts, body);
  host.className = 'collaboration page-host group overflow-auto';
  host.replaceChildren(frame);
  let busy = 0;
  let disposed = false;
  /** 上一次交给离线外壳缓存失败了（ADMIN-US-239）：离线状态写明离线时可能打不开没访问过的页面。 */
  let offlineFailed = false;
  // 离线状态（ADMIN-US-239）：常驻、原地更新；这一版应用已预取完时写明工作台已可离线使用，缓存失败时写明后果
  const offlineNote = element('p', '', 'text-xs empty:hidden');
  offlineNote.dataset['testid'] = 'offline-status';
  const offlineTexts: Readonly<Record<'ready' | 'failed' | 'preparing', string>> = {
    ready: '工作台已可离线使用',
    failed: '离线页面缓存失败：离线时可能打不开没访问过的页面，在线使用不受影响',
    preparing: ''
  };
  const offlineStatus = () => {
    const ready = host.dataset['offlineReady'] === 'true' ? 'ready' : 'preparing';
    const state = offlineFailed ? 'failed' : ready;
    offlineNote.dataset['state'] = state;
    offlineNote.textContent = offlineTexts[state] && tx(offlineTexts[state]);
    offlineNote.classList.toggle('text-warning', state === 'failed');
    offlineNote.classList.toggle('text-base-content/70', state !== 'failed');
    return offlineNote;
  };
  /** 当前地址与它对应的分区（ADMIN-US-237：空间与分区来自地址）。 */
  let route = options.route.current();
  let view: CollaborationView = viewOf(route.section);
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
  /** 打开从本机数据导入的预览（ADMIN-US-239）：上下文区的入口与实体页空态的按钮共用这一个函数，函数本身不变 */
  const openImport = () => {
    const read = options.importAnonymous;
    if (read) void perform(() => importPreview(controller, perform, read));
  };
  // 首次载入的进度页（ADMIN-US-239）：常驻、原地更新，进度变化时读屏只读变了的那一句，Tab 到「重试」之后焦点不丢
  const loadingPage = spaceLoadingPage(() => void perform(() => controller.retrySpaceLoad()));
  const disclosures: Disclosures = { isOpen: key => formDrafts.isOpen(key), reveal: render };
  // 变更请求页写明本机还有几项未推送（ADMIN-US-262 AC#5）：本机打开着的分支与 ↑N 取同步工作台内核的
  const prs = new PullRequestView(controller, perform, render, disclosures, () => workbench.state.branch);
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
  /** 正在加入工作台：控制器随之进入工作台，这期间清单还没重读，不能因此判为不是成员（见 {@link enterRoute}）。 */
  let accepting = false;
  /** 加入成功之后（命令已生效、控制器已进入工作台）：回到工作区，去掉地址里的邀请片段，提示并导航。 */
  const afterJoin = () => {
    leavePr();
    leaveInvitationInAddress();
    controller.notify('邀请已接受', 'success');
    options.route.navigate('/');
    render();
  };
  /**
   * 邀请的落地卡片（ADMIN-US-245）：不经 `perform`——命令被拒与结果不确定都由卡片自己按预览、成员投影核对并换呈现，
   * 不弹全局的失败提示。令牌与幂等键只在卡片的内存里，不写任何本机存储。
   */
  const landingActions: InvitationCardActions = {
    preview: ticket => controller.previewInvitation(ticket),
    join: async (ticket, operationId) => {
      accepting = true;
      try {
        await controller.acceptInvitation(ticket.teamId, ticket.appId, ticket.id, ticket.token, operationId);
      } finally {
        accepting = false;
      }
      afterJoin();
    },
    decline: (ticket, operationId) =>
      controller.declineInvitation(ticket.teamId, ticket.appId, ticket.id, ticket.token, operationId),
    joined: async ticket => {
      accepting = true;
      try {
        if (!(await controller.enterIfMember(ticket.teamId, ticket.appId))) return false;
      } finally {
        accepting = false;
      }
      afterJoin();
      return true;
    },
    enter: () => {
      options.route.navigate('/');
      render();
    },
    switchAccount: () => controller.logout(),
    leave: leaveInvitationInAddress,
    online: () => navigator.onLine,
    changed: render
  };
  const landing = mountInvitationCard(landingActions);
  /**
   * 页面地址带着邀请（打开链接、登录之后回来）时，登录之后才读预览、打开落地卡片；同一个账号只开一次，
   * 地址片段后来换成另一份邀请（在已打开的页面里再打开一条链接）时重新开（`reopen`）。
   */
  let landedFor: string | null = null;
  const landOnInvitation = (reopen = false) => {
    const user = controller.user?.id ?? null;
    if (!user || (landedFor === user && !reopen) || !carriesInvitation(location.href)) return;
    landedFor = user;
    landing.open(location.href);
  };
  const hashChanged = () => landOnInvitation(true);
  /** 粘贴框解析成功：把链接带到地址上（换账号登录、刷新都回到这张卡片）并打开它。 */
  const openInvitation = (link: string) => {
    landedFor = controller.user?.id ?? null;
    showInvitationInAddress(link);
    landing.open(link);
  };
  /** 邀请表单指向成员表里的某一行（ADMIN-US-245）：导航到成员页，重绘之后把焦点放到那一行。 */
  let memberToShow: string | null = null;
  const showMember = (userId: string) => {
    memberToShow = userId;
    options.route.navigate(workbenchPath('members'));
  };
  const pickerActions: TeamPickerActions = {
    perform,
    openOffline: (entry: TaskEntry) =>
      switchContext(async () => {
        await controller.openOffline(entry);
      })
  };
  /** 正在进入的工作台（工作区标识）：同一个工作台的进入不重复发起。 */
  let entering: string | null = null;
  /**
   * 让控制器进入部署里唯一的工作台（C12「一个工作台」）：在线时取账号可见的那一个；读到的清单里没有（不是成员、已被移出）时
   * 离开已进入的工作台，页面显示「还不是成员」或无权访问。清单还没读到（初始化中）时什么都不做，读到之后的变化会再走到这里。
   */
  const enterRoute = () => {
    // 工作台副本在本页开着时被移除（ADMIN-US-234）：停在说明页，不按地址重新进入
    if (!controller.user || controller.removedCopy) return;
    if (!controller.online) {
      enterOffline();
      return;
    }
    const target = controller.workbench();
    if (!target) {
      if (controller.workspace && controller.directoryLoaded && !accepting)
        void perform(() => controller.leaveWorkspace());
      return;
    }
    if (controller.workspace && sameSpace(controller.workspace, target)) return;
    if (controller.spaceLocksMissing) return;
    const key = encodeSpaceId(target);
    if (entering === key) return;
    entering = key;
    // 换了上下文的那次重绘按地址取分区与选中态（见 renderPage）
    void perform(() => controller.selectWorkspace(target)).finally(() => {
      if (entering === key) entering = null;
    });
  };
  /**
   * 离线进入工作台（ADMIN-US-237 AC#5）：取此设备上这个身份进入过的那一个；载入过就不访问网络打开它的库，没载入过的由页面说明
   * 首次进入需要联网。
   */
  const enterOffline = () => {
    const target = controller.rememberedWorkbench();
    if (!target || (controller.workspace && sameSpace(controller.workspace, target))) return;
    if (!controller.spaceLoadedOnDevice(target)) return;
    const key = encodeSpaceId(target);
    if (entering === key) return;
    entering = key;
    void perform(() => controller.enterSpaceOffline(target)).finally(() => {
      if (entering === key) entering = null;
    });
  };
  /** 分区与变更请求的选中态按地址取：地址变了、或换了上下文之后。 */
  const fromRoute = () => {
    view = viewOf(route.section);
    const id = route.section === 'changes' ? route.changeId : null;
    if (id === prs.selected) return;
    if (id) prs.show(id);
    else {
      prs.selected = null;
      prs.selectedRecord = null;
    }
  };
  /** 地址变了：按新地址换分区与选中的变更请求，再让控制器跟上工作台。 */
  const applyRoute = () => {
    route = options.route.current();
    fromRoute();
    enterRoute();
    render();
  };
  /** 在线读到的清单里没有工作区（不是成员、已被移出）：页面显示「还不是成员」或无权访问；接受邀请进行中不下这个结论。 */
  const unreachable = () => controller.directoryLoaded && !controller.workbench() && !accepting;
  /** 不可进入页：同一种原因在重绘之间复用同一个元素，换原因或离开时卸载。 */
  let unavailable: { reason: SpaceUnavailableReason; node: HTMLElement; dispose: () => void } | undefined;
  /** 空间的遮罩（ADMIN-US-250）与它对应的状态。 */
  let gateNode: HTMLDialogElement | undefined;
  /** 撤掉遮罩在 UI SDK 常驻层里的登记。 */
  let releaseGateLayer: (() => void) | undefined;
  let gateKey = '';
  /** 遮罩不变时的上一次内容键：换了遮罩就退出放弃输入的二次确认。 */
  let gateBase = '';
  /** `moved` 遮罩上点了「放弃输入并跟随」、正在二次确认（ADMIN-US-250 AC#2）。 */
  let discarding = false;
  /** 遮罩打开前有焦点的元素（撤遮罩时还回去）。 */
  let gateReturn: { node: HTMLElement | null; testid: string | null } | undefined;
  /** 本页自己的动作：遮罩立即挡住，过一会儿才显出来。 */
  let gateReveal: ReturnType<typeof setTimeout> | undefined;
  const unavailablePage = (reason: SpaceUnavailableReason): HTMLElement => {
    if (unavailable?.reason === reason) return unavailable.node;
    unavailable?.dispose();
    const node = element('div');
    // 「还不是成员」与无权访问（曾是成员、此设备留有锁定副本）两页都给出从邀请链接加入的路径（ADMIN-US-240）：落地卡片在说明之上，
    // 粘贴邀请链接的框在说明之下（ADMIN-US-245）；离线时同样给，卡片写明需要联网
    const joinable = reason === 'not-member' || reason === 'no-access';
    const user = controller.user;
    const dispose = mountSpaceUnavailable(node, {
      reason,
      // 被移出之后：保留并锁定的未推送项数读本机记录（服务端此时已读不到），当时未保存的输入只在不刷新的这一次写（ADMIN-US-233）
      left:
        reason === 'no-access' && user ?
          {
            unpushed: unpushedBranches(localStorage, user.id).reduce((sum, branch) => sum + branch.unpushed, 0),
            inputLost: controller.leftWithUnsavedInput
          }
        : undefined,
      lead: joinable ? landing.node : undefined,
      extra: joinable ? invitationEntry(openInvitation) : undefined,
      actions: {
        signIn: () => options.signIn?.(),
        retry: () => void perform(() => controller.retrySpaceLoad()),
        reload: () => window.location.reload()
      }
    });
    unavailable = { reason, node, dispose };
    return node;
  };
  const dropUnavailable = () => {
    unavailable?.dispose();
    unavailable = undefined;
  };
  /**
   * 「我的修改」页（ADMIN-US-231）：自己订阅内核与控制器、自己重绘（说明框里的输入与列表的焦点在整块重绘之间不丢），在重绘之间复用
   * 同一个元素，离开这个分区时卸载。
   */
  let myChanges: { node: HTMLElement; dispose: () => void } | undefined;
  const myChangesPage = (): HTMLElement => {
    if (myChanges) return myChanges.node;
    const node = element('div');
    const dispose = mountMyChanges(node, {
      workbench,
      controller,
      perform,
      navigate: path => options.route.navigate(path),
      selectTab: tab => options.route.navigate(myChangesPath(tab)),
      mobile: options.mobile,
      // 页底推送按钮旁的主动作（ADMIN-US-262）：与分支菜单里的同一个判定与执行
      mainActions: target =>
        mountMainAction(target, {
          workbench,
          navigate: path => options.route.navigate(path),
          testid: 'my-changes-main-action',
          translate: options.translate,
          subscribeLanguage: options.subscribeLanguage
        }),
      translate: options.translate,
      subscribeLanguage: options.subscribeLanguage
    });
    myChanges = { node, dispose };
    return node;
  };
  const dropMyChanges = () => {
    myChanges?.dispose();
    myChanges = undefined;
  };
  /** 已交给离线外壳缓存过的工作台库：库打开之后才懒加载的资源（sqlite-wasm 等）也要缓存，离线冷启动才打得开。 */
  let offlinePrepared: unknown;
  const prepareOffline = () => {
    const database = controller.teamDatabase();
    if (!database || database === offlinePrepared) return;
    offlinePrepared = database;
    refreshOfflineShell(true);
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
    landOnInvitation();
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
  window.addEventListener('hashchange', hashChanged);
  function renderPage() {
    stale = false;
    const context = JSON.stringify([controller.user?.id, controller.workspace?.teamId, controller.workspace?.appId]);
    if (context !== renderedContext) {
      renderedContext = context;
      // 换了账号或工作台：上一个上下文的选中态作废，按地址重新取
      prs.selected = null;
      prs.selectedRecord = null;
      fromRoute();
    }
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
    const inSpace = !!controller.workspace;
    const contextArea = inSpace && view === 'workspace' && (!!controller.snapshot || !controller.online);
    host.className =
      contextArea ?
        'collaboration group max-h-[45vh] shrink-0 overflow-auto'
      : 'collaboration page-host group overflow-auto';
    host.dataset['section'] = contextArea ? 'entities' : view;
    top.className =
      'sticky top-0 z-20 -mx-4 flex flex-col gap-3 border-b border-base-300 bg-base-100/95 px-4 py-4 backdrop-blur md:-mx-6 md:px-6';
    top.replaceChildren(...layout.top);
    top.hidden = !layout.top.length;
    alerts.replaceChildren(...notices());
    aside.replaceChildren(...layout.aside);
    // 自己重绘的页面（「我的修改」）在重绘之间是同一个元素：原样留着，不摘下再插回（那样会丢掉页面里的焦点）
    if (!sameChildren(mainTop, layout.main)) mainTop.replaceChildren(...layout.main);
    saveHint.show(layout.context ? workbench.state.hint : null, id => workbench.state.dismissHint(id));
    // 实体页的空态里的「从本机数据导入…」与上下文区的入口同一个出现条件、同一个打开函数（ADMIN-US-240）
    offerLocalImport(layout.importable ? openImport : null);
    if (myChanges && !layout.main.includes(myChanges.node)) dropMyChanges();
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
    focusMember();
  }
  /** 成员页渲染出来之后，把焦点放到邀请表单指向的那一行（找不到就留到下一次重绘）。 */
  function focusMember() {
    if (!memberToShow || view !== 'members') return;
    const row = host.querySelector<HTMLElement>(`[data-member-id="${CSS.escape(memberToShow)}"]`);
    if (!row) return;
    memberToShow = null;
    row.tabIndex = -1;
    row.scrollIntoView?.({ block: 'center' });
    row.focus();
  }
  /**
   * 界面里换了分区或选中的变更请求（打开任务、点开通知、建好变更请求、没有成员管理权时回到第一个页面）：
   * 把地址带过去。导航放到下一个微任务，免得在这次重绘里重入。
   */
  function reconcileRoute() {
    if (!controller.snapshot || !controller.workspace) return;
    // 登记进工作台的自定义页面（ADMIN-US-242 AC#6）：协作界面只渲染上方的上下文区，地址留在页面上
    if (route.section === 'page' && view === 'workspace') return;
    const desired =
      view === 'prs' ?
        prs.selected ?
          `changes/${prs.selected}`
        : 'changes'
      : sectionOf(view);
    const shown = route.section === 'changes' && route.changeId ? `changes/${route.changeId}` : route.section;
    if (desired !== shown) queueMicrotask(() => options.route.navigate(workbenchPath(desired)));
  }
  /** 按登录状态与地址决定各区域的内容。 */
  function regions(): Regions {
    const top = [pageHeader(controller)];
    const empty = { aside: [] };
    if (!controller.user) {
      // 离线打开工作台地址、身份已过期：说明需要联网重新登录，登录入口离线时停用（ADMIN-US-237 AC#5）
      if (!controller.online) return { ...empty, top: [], main: [unavailablePage('locked')] };
      return { ...empty, top, main: [signedOut()] };
    }
    // 工作台副本在本页开着时被移除（ADMIN-US-234 AC#5、AC#6）：停在说明页，点「重新载入」才走首次载入
    if (controller.removedCopy) return { ...empty, top: [], main: [unavailablePage('removed')] };
    // 在线读不到部署的工作区：此设备留有该身份的副本为无权访问（曾是成员），否则为「还不是成员」（C12「一个工作台」）
    if (unreachable())
      return { ...empty, top: [], main: [unavailablePage(controller.hasDeviceCopy() ? 'no-access' : 'not-member')] };
    // 浏览器不支持工作台级协调（Web Locks、BroadcastChannel）：不进入工作台（ADMIN-US-250）
    if (controller.spaceLocksMissing) return { ...empty, top: [], main: [unavailablePage('locks-unavailable')] };
    const here = !!controller.snapshot && !!controller.workspace;
    if (!here && !controller.online) return offlineRegions(top);
    dropUnavailable();
    // 首次载入（ADMIN-US-239）：进度页写明已载入与总数；暂停与失败停在同一页写明原因、给出重试。载完之前不显示任何记录、不放行到页面
    const load = here ? controller.spaceLoad : null;
    if (load) {
      loadingPage.show(load);
      return { ...empty, top, main: [loadingPage.node] };
    }
    if (here) top.push(offlineStatus());
    if (!here) return { ...empty, top, main: [emptyState('refresh-cw', '正在进入工作台…')] };
    if (gated()) return { ...empty, top: [], main: [] };
    if (view === 'workspace') {
      const read = options.importAnonymous;
      // 新建、打开与切换分支在顶栏分支芯片的下拉里（ADMIN-US-249），上下文区只留上下文条、当前分支的操作与「从本机数据导入…」。
      // 「主干」位置（未命名的工作分支）没有操作条：直接在实体页编辑，保存即得名；没有编辑权限的成员由实体页上方常驻的只读说明负责，
      // 上下文区不再重复；还没有位置（离线时分支已锁定）时引导打开分支
      const named = controller.task && controller.task.nameSource !== 'unnamed';
      // 入口一律查功能权限表（ADMIN-US-242）：引导新建分支看「新建分支」行，导入看「从本机数据导入」行
      const idle = !controller.task && allows('create-branch') ? [noTaskNotice()] : [];
      const branch = workbench.state.branch;
      const context = branchContext(branch);
      const behind =
        branch &&
        branchBehind(branch, () => void perform(() => controller.switchBranch(null, branch.unpushed)), !lacks('push'));
      // 位置确定之前（进入空间的独占段还在进行）不给导入入口：导入要落在确定的分支上，遮罩也会盖住刚打开的预览。导入比对的是本机的
      // 当前分支、清单读落盘的，离线照样可用（ADMIN-US-239）
      const importing = read && controller.task && allows('import-local') ? [importEntry(openImport)] : [];
      const main = [
        ...landed(),
        ...(context ? [context] : []),
        ...(behind ? [behind] : []),
        ...(named ? [taskView(controller, perform, { fork: branch?.state === 'merged' })] : idle),
        ...importing
      ];
      return { top, aside: [], main, context: true, importable: importing.length > 0 };
    }
    // 「我的修改」页自带页头；在线成员不进本页（D-26，留在变更请求页），不挂工作台的页头
    if (view === 'my-changes') return { ...empty, top: [], main: [...landed(), myChangesPage()] };
    const content = {
      prs: () => prs.view(),
      history: () => historyView(controller, perform, disclosures, openChangeRequest),
      notifications: () => notificationsView(controller, perform, openNotice),
      members: () => membersView(controller, perform, { navigate: path => options.route.navigate(path) }),
      invite: () => inviteView(controller, perform, { showMember }),
      invitations: () => invitationsView(controller, perform),
      protection: () => protectionView(controller, perform, { navigate: path => options.route.navigate(path) })
    }[view as Exclude<CollaborationView, 'workspace' | 'my-changes'>]();
    return { ...empty, top, main: [...landed(), content] };
  }
  /** 一个入口此刻可不可用：查功能权限表（ADMIN-US-242），读工作台本机库的授权快照。 */
  function allows(key: Parameters<typeof controller.feature>[0]): boolean {
    return controller.feature(key).state === 'available';
  }
  /** 授权快照已取到、按功能权限表确实没有这项功能（授权未知时不下这个结论）。 */
  function lacks(key: Parameters<typeof controller.feature>[0]): boolean {
    const feature = controller.feature(key);
    return feature.state !== 'available' && feature.reason !== 'grants-unknown';
  }
  /**
   * 当前分区过不过得了路由的门（ADMIN-US-242）：与三端的门组件同一个判定（`spaceRouteGate()`）。不放行时协作界面不渲染分区的内容
   * （成员表等不出现在页面上），地址不变，无权访问页由门组件显示；工作台本机库还没打开时不下结论。
   */
  function gated(): boolean {
    const access = { ...controller.grants(), role: null, ready: !!controller.teamDatabase() };
    return !spaceRouteGate(workbenchPath(sectionOf(view)), access, noSpaceAccess).open;
  }
  /** 已是成员时，邀请的落地卡片显示在落地页面的内容区上方（ADMIN-US-245）。 */
  function landed(): HTMLElement[] {
    return landing.visible() ? [landing.node] : [];
  }
  /**
   * 离线时还没进入工作台（ADMIN-US-237 AC#5）：此设备上这个身份载入过的工作台正在进入；没载入过（或首次载入没有完成）时说明
   * 首次进入需要联网。进入之后与在线时同一套分区。
   */
  function offlineRegions(top: HTMLElement[]): Regions {
    const remembered = controller.rememberedWorkbench();
    if (!remembered || !controller.spaceLoadedOnDevice(remembered))
      return { aside: [], top: [], main: [unavailablePage('offline-first-entry')] };
    dropUnavailable();
    if (gated()) return { aside: [], top: [], main: [] };
    // 成员与权限需要联网：页面自己写明原因、不显示名单，恢复联网后不刷新即载入（ADMIN-US-241 AC#1）
    if (view === 'members') return { aside: [], top, main: [membersView(controller, perform)] };
    // 主干保护离线只读：显示此设备上次在线读到的配置，从未读到过时写明需要联网（ADMIN-US-243 AC#8）
    if (view === 'protection')
      return {
        aside: [],
        top,
        main: [protectionView(controller, perform, { navigate: path => options.route.navigate(path) })]
      };
    // 依赖云端的页面（变更请求、历史与审计、通知）离线且没有已加载的内容：统一的「需要联网」说明，不发请求（ADMIN-US-239）
    if (view === 'prs' || view === 'history' || view === 'notifications')
      return { aside: [], top, main: [onlineRequired()] };
    const drafts = controller.offlineDrafts.filter(entry => sameSpace(entry.context, remembered));
    // 离线冷启动也能从本机数据导入（ADMIN-US-239 AC#5）：比对本机的当前分支，清单读落盘的
    const importing =
      view === 'workspace' && options.importAnonymous && controller.task && allows('import-local') ?
        [importEntry(openImport)]
      : [];
    const importable = importing.length > 0;
    if (drafts.length) return { aside: [], top, main: [offlineTasks(drafts, pickerActions), ...importing], importable };
    if (importable) return { aside: [], top, main: importing, importable };
    return { aside: [], top, main: [emptyState('refresh-cw', '正在进入工作台…')] };
  }
  /** 依赖云端的页面在离线时的说明（`space-online-required`，ADMIN-US-239）：三个页面同一份，恢复联网后照常进入。 */
  function onlineRequired(): HTMLElement {
    const node = emptyState(
      'cloud-off',
      '需要联网',
      '这个页面的内容从云端读取，离线时不发请求；恢复联网后即可查看。实体页离线照常可用。'
    );
    node.dataset['testid'] = 'space-online-required';
    return node;
  }
  /** 会话失效或已退出（应用的路由随后会带到登录页）：说明并提供「去登录」。 */
  function signedOut(): HTMLElement {
    const actions =
      options.signIn ? [button('去登录', options.signIn, false, { tone: 'primary', icon: 'log-in' })] : [];
    return emptyState('lock', '登录后进入工作台', '登录状态已失效或已退出，重新登录后回到这里。', actions);
  }
  function dismissMessage() {
    controller.notify('');
    render();
  }
  /**
   * 历史页从合并版本打开它的变更请求（ADMIN-US-275 AC#2）：切到变更请求分区并选中它，停在「版本」页签——分支上的版本与作者
   * 不在主干的祖先链里，在这里列出；地址随之跟上。
   */
  function openChangeRequest(prId: string) {
    prs.show(prId, 'commits');
    view = 'prs';
    render();
  }
  /**
   * 点开一条通知：邀请被拒绝的进入「邀请记录」（ADMIN-US-245）；主干保护变更的，管理员进入「主干保护」页（ADMIN-US-243）；
   * 角色变更的留在通知页（ADMIN-US-233）；其余切到 PR 分区并选中它，有讨论线程时打开讨论并定位，否则打开检查。
   */
  function openNotice(notice: Notice) {
    if (notice.kind === 'invite-declined') {
      view = 'invitations';
      return;
    }
    // 主干保护变更（ADMIN-US-243）：管理员进入「主干保护」页，其他成员留在通知页
    if (notice.kind === 'protection') {
      if (allows('protection')) view = 'protection';
      return;
    }
    // 角色变更（ADMIN-US-233）：留在通知页
    if (notice.kind === 'role-changed') return;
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
    if (controller.message) list.push(messageNotice());
    return list;
  }
  /**
   * 最近一条提示；失败提示带折叠的技术详情（错误码与原始消息，ADMIN-US-232）——原始消息只在这里，不进提示正文。
   * 结果不确定的请求不在这里：它们是「我的修改」页需要处理里的条目（ADMIN-US-232），全局的待确认提示随之下线。
   */
  function messageNotice(): HTMLElement {
    const detail = controller.messageDetail;
    if (!detail) return alert(controller.message, controller.messageTone, dismissMessage);
    const content = element('div', '', 'min-w-0 space-y-1');
    content.append(element('p', controller.message));
    const details = element('details', '', 'text-xs opacity-80');
    details.dataset['testid'] = 'notice-details';
    details.append(
      element('summary', '技术详情', 'cursor-pointer select-none'),
      element('p', tx('错误码：{v0}', { v0: detail.code }), 'font-mono', true),
      element('p', detail.raw, 'break-all font-mono', true)
    );
    content.append(details);
    return alert(content, controller.messageTone, dismissMessage);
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
    const base = gate ? JSON.stringify(gate) : '';
    if (base !== gateBase) discarding = false;
    gateBase = base;
    const key = base && discarding ? `${base}#discard` : base;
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
      // D-25 只有一个工作台，遮罩上没有「离开此空间」：出路是本机数据（本机库下线之前；副本与修改原样保留），
      // ADMIN-US-236 再接入修复（ADMIN-US-250 AC#7）
      box.append(
        element('p', '本机副本需要修复，修改没有丢', 'font-medium'),
        modalActions(
          gateAction(tx('本机数据（未同步）'), 'local-data', async () => options.route.navigate(localDataPath()))
        )
      );
    } else if (gate.reason === 'merged') {
      box.append(...mergedGate(gate));
    } else if (gate.reason === 'misplaced') {
      // 事后核对发现刚才的保存落在了别的分支（ADMIN-US-250 AC#9）：保存不回退，「知道了」之后本页跟随到那条分支
      box.append(
        element(
          'p',
          tx('刚才保存的记录（{v0} {v1}）存到了分支「{v2}」，保存没有回退', {
            v0: gate.entity,
            v1: gate.record,
            v2: gate.branch
          }),
          'font-medium',
          true
        ),
        modalActions(gateAction(tx('知道了'), 'acknowledge', () => controller.resolveMisplaced()))
      );
    } else {
      box.append(
        element(
          'p',
          tx('这张表单是在「{v0}」上打开的，另一个标签页已切到「{v1}」', { v0: gate.from, v1: gate.to }),
          'font-medium',
          true
        ),
        ...movedActions(gate)
      );
    }
    dialog.append(box);
    document.body.append(dialog);
    // 登记为 UI SDK 的常驻层：实体表单这类模态弹层（早于遮罩打开）把它外面的按下当外部按下、吞掉随后的点击，遮罩上的按钮就点不动；
    // 常驻层不被模态层置为 inert，在它里面的按下也不算外部按下（ADMIN-US-250 AC#2）
    releaseGateLayer = bindPersistentLayer(dialog);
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
    releaseGateLayer?.();
    releaseGateLayer = undefined;
    gateNode.close();
    gateNode.remove();
    gateNode = undefined;
    const back = gateReturn;
    gateReturn = undefined;
    if (back?.node?.isConnected) back.node.focus();
    else if (back?.testid) document.querySelector<HTMLElement>(`[data-testid="${back.testid}"]`)?.focus();
  }
  /**
   * `moved` 遮罩的出路：切回原分支，或放弃输入并跟随；放弃要二次确认（ADMIN-US-250 AC#2），确认之前「返回」回到两个出路。
   */
  function movedActions(gate: Extract<SpaceGate, { reason: 'moved' }>) {
    const redraw = (next: boolean) => async () => {
      discarding = next;
      renderGate();
    };
    if (!discarding)
      return [
        modalActions(
          gateAction(tx('切回「{v0}」', { v0: gate.from }), 'switch-back', () => controller.resolveMoved('back')),
          gateAction(tx('放弃输入并跟随'), 'discard-follow', redraw(true))
        )
      ];
    return [
      element(
        'p',
        tx('放弃这张表单里未保存的输入，跟随到「{v0}」？放弃的输入不能恢复', { v0: gate.to }),
        'text-sm',
        true
      ),
      modalActions(
        gateAction(tx('返回'), 'discard-cancel', redraw(false)),
        gateAction(tx('确认放弃'), 'discard-confirm', () => controller.resolveMoved('follow'))
      )
    ];
  }
  /**
   * `merged` 遮罩（ADMIN-US-235 AC#2）：当前分支已被别人合并，写明去向；「拉取」与同步按钮的拉取是同一轮，本页有未保存的输入时停用并
   * 写明原因（AC#5）；「继续编辑」撤遮罩。两个动作都记下这条分支已确认，这台设备不再为它起遮罩。
   */
  function mergedGate(gate: Extract<SpaceGate, { reason: 'merged' }>): HTMLElement[] {
    const next =
      gate.unpushed ?
        tx('未推送的修改将在拉取时搬到一条以最新主干为起点的新分支')
      : tx('拉取后回到主干，看到合并后的数据');
    const pull = gateAction(tx('拉取'), 'pull', async () => {
      if (controller.unsavedInput) return;
      controller.acknowledgeMergedGate();
      await workbench.state.pull();
    });
    pull.dataset['testid'] = 'merged-gate-pull';
    const parts = [
      element('p', tx('分支「{v0}」已合并', { v0: gate.branch }), 'font-medium', true),
      element('p', next, 'text-sm', true)
    ];
    if (controller.unsavedInput) {
      const reason = element('p', tx('有未保存的输入：先保存或取消，再拉取'), 'text-sm text-warning', true);
      reason.id = 'merged-gate-pull-reason';
      pull.setAttribute('aria-disabled', 'true');
      pull.setAttribute('aria-describedby', reason.id);
      pull.classList.add('btn-disabled');
      parts.push(reason);
    }
    const resume = gateAction(tx('继续编辑'), 'continue', async () => controller.acknowledgeMergedGate());
    resume.dataset['testid'] = 'merged-gate-continue';
    return [...parts, modalActions(pull, resume)];
  }
  function gateAction(text: string, action: string, run: () => Promise<void>): HTMLElement {
    const node = button(text, () => perform(run), false, {
      tone: ['switch-back', 'acknowledge', 'discard-confirm', 'pull'].includes(action) ? 'primary' : 'ghost',
      literal: true
    });
    node.dataset['testid'] = 'space-gate-action';
    node.dataset['action'] = action;
    return node;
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
  /**
   * 把已加载的资源交给离线外壳缓存（ADMIN-US-239）。`full`（工作台库打开之后）时先预取工作台的懒加载路由，缓存完成后记下这一版应用
   * 已可离线使用。宿主的 `data-offline-ready` 按就绪标记：这一版已预取过即为 true，换了版本在预取完成之前为 false。缓存失败时
   * 离线状态写明离线时可能打不开没访问过的页面，不影响在线使用。
   */
  function refreshOfflineShell(full: boolean) {
    const version = appVersion();
    host.dataset['offlineReady'] = String(offlineReadyFor(version));
    void (async () => {
      if (full) await options.prefetch?.();
      const cached = await prepareOfflineShell(version);
      if (full && cached) markOfflineReady(version);
    })()
      .then(() => (offlineFailed = false))
      .catch(() => (offlineFailed = true))
      .finally(() => {
        if (disposed) return;
        host.dataset['offlineReady'] = String(offlineReadyFor(version));
        render();
      });
  }
  landOnInvitation();
  enterRoute();
  render();
  const unsubscribeLanguage = options.subscribeLanguage?.(render);
  const unsubscribeRoute = options.route.subscribe(applyRoute);
  // 离开工作台（去本机数据、后退）之前：编辑界面还有未保存的输入就拦下，提示先保存或取消并把焦点放回表单
  const unregisterLeave = registerSpaceLeaveGuard(pathname => {
    // 有未保存的输入时只放行留在那个实体页上的导航（只换查询参数）；去别的页面一律拦下，焦点回到打开着的表单
    if (!controller.unsavedInput || pathname === spaceUnsavedPath()) return true;
    void controller.failure(new CollaborationError('unsaved', '先在编辑界面里保存或取消未保存的输入'));
    focusOpenForm();
    return false;
  });
  refreshOfflineShell(false);
  return () => {
    disposed = true;
    offerLocalImport(null);
    window.removeEventListener('hashchange', hashChanged);
    landing.dispose();
    closeGate();
    unsubscribeLanguage?.();
    unsubscribeRoute();
    unregisterLeave();
    dropUnavailable();
    dropMyChanges();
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

/** 容器里现有的子元素是否就是这些元素、顺序也相同（相同就不必摘下再插回）。 */
function sameChildren(parent: HTMLElement, nodes: readonly HTMLElement[]): boolean {
  return parent.children.length === nodes.length && nodes.every((node, index) => parent.children[index] === node);
}

/** 界面内视图对应的地址段（变更请求另带标识，由调用方处理）。 */
function sectionOf(view: CollaborationView): SpaceSection {
  return (Object.keys(sectionViews) as SpaceSection[]).find(section => sectionViews[section] === view)!;
}
