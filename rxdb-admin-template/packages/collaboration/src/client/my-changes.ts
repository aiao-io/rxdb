/**
 * 「我的修改」页（ADMIN-US-231，D-26 第 5 项；2026-12-08 起照 GitHub Desktop 与历史页合成一页）：工作台路由 `/my-changes` 上的一份原生 DOM，
 * 由协作界面按分区挂载。
 *
 * @remarks
 * 照 GitHub Desktop 的仓库窗口：最上面是一条工具栏（当前分支及其状态、上次检查时间，离线时写明离线），下面是需要处理（标题与数量，有条目时
 * 列出卡片），再下面左右两栏。左栏上方是「修改」「历史」两个页签（`role="tablist"`，方向键切换，当前页签记在地址查询参数 `tab` 里）：
 * 修改页签是筛选框、「N 项修改」表头（导出与放弃）、按实体分组的记录列表与底部的推送框（推送说明与按钮，与顶栏同一个判定）；历史页签是
 * 当前分支的版本（`my-changes-history.ts`，取代单独的历史页）。右栏是选中那一行的详情：修改页签是字段的改前与改后，没有修改时是「没有未推送
 * 的修改」与建议的下一步；历史页签是版本详情或两个版本的对比。外壳的移动端判定为真时只有一栏：先列表，点一行进入详情，详情上有返回列表的
 * 入口，返回后焦点回到那一行。
 *
 * 数字一律读同步工作台内核的快照（↑N、↓N、需要处理条目、上次检查时间），页面自己不算数；逐行清单经 `my-changes-data.ts` 读取。
 * 推送框的按钮与顶栏同步按钮同一个判定：有待拉取的版本时先是拉取，其余是推送，都没有时推送停用并写明原因；从这里推送不弹确认条，
 * 说明框就是确认条里的说明。不可用的按钮用 `aria-disabled` 保留焦点，经 `aria-describedby` 读出原因与下一步（原因表同顶栏）。
 */
import type { SchemaManifest } from '../model.js';
import { roleLabel } from '../roles.js';
import { systemFieldOf } from '../schema.js';
import type { SyncActivity } from './activity-log.js';
import { attentionCard } from './attention-card.js';
import type { AttentionAction, AttentionItem } from './attention.js';
import { unpushedDeviceOnly } from './branch-context.js';
import { changeRequestPath, changeRequestsPath } from './change-request-path.js';
import type { CollaborationController } from './controller.js';
import {
  badge,
  button,
  element,
  input,
  loading,
  modal,
  modalActions,
  tabList,
  tabPanel,
  userElement,
  withUserContent,
  type BadgeTone,
  type Perform,
  type TabItem
} from './elements.js';
import { dateTime, relativeTime } from './format.js';
import { icon, type IconName } from './icons.js';
import { entityText, fieldText } from './labels.js';
import {
  readIncoming,
  readIncomingMore,
  readPendingChanges,
  type IncomingVersions,
  type MyChangesSource,
  type PendingChanges,
  type UnfinishedVersion
} from './my-changes-data.js';
import {
  firstVersion,
  historyDetail,
  historyList,
  historyTabState,
  statusMark,
  type HistoryTab,
  type HistoryTabState,
  type MyChangesHistorySource
} from './my-changes-history.js';
import { commandName, operationIdOf, versionedCommands } from './pending-requests.js';
import type { PendingOperation, PendingRow } from './pending-rows.js';
import { operationLabels, recordName, shownValue } from './pending-text.js';
import { pushSummary } from './push-confirm.js';
import { recordListSearch } from './record-filter.js';
import { mirrorMoveConfirm, mirrorMoveName, openReloadDialog } from './repair-dialog.js';
import { takeGotoPush } from './sign-out-confirm.js';
import { workbenchPath } from './space-directory.js';
import { focusOpenForm } from './space-leave.js';
import { staleReminder } from './stale-reminder.js';
import { persistenceNote } from './storage-persistence.js';
import { syncActionName, type MobileSignal } from './sync-group.js';
import type { SyncDisabledReason } from './sync-reasons.js';
import type {
  SyncAttentionOutcome,
  SyncBranch,
  SyncBranchState,
  SyncWorkbench,
  SyncWorkbenchState
} from './sync-workbench.js';
import { testLimit } from './test-points.js';
import { tx, useTranslation, type Translate } from './translate.js';
import { downloadUnpushed } from './unpushed-export.js';

/** 页签：修改（待推送）与历史（当前分支的版本、待拉取与最近活动）。 */
export type MyChangesTab = 'changes' | 'history';

/** 页面读写的内核成员：`defaultSyncWorkbench()` 满足它，单测换替身。 */
export type MyChangesWorkbench = Pick<
  SyncWorkbench,
  | 'state'
  | 'access'
  | 'persisted'
  | 'stale'
  | 'subscribe'
  | 'pushWith'
  | 'retryUpload'
  | 'activity'
  | 'attend'
  | 'localCopyBlocked'
>;

/** 页面用到的控制器成员：读清单与数据模式、放弃修改、未保存输入的拦截与变化通知，以及历史页签的版本历史（ADMIN-US-258）。 */
export type MyChangesController = MyChangesSource &
  MyChangesHistorySource &
  Pick<
    CollaborationController,
    | 'schema'
    | 'discardDraft'
    | 'ensureSaved'
    | 'failure'
    | 'openTask'
    | 'spaceLoading'
    | 'uploadExpired'
    | 'pendingRequests'
    | 'reloadCopy'
    | 'branchRows'
    | 'addEventListener'
    | 'removeEventListener'
  >;

/**
 * 「我的修改」页读的站内地址（三端的路由桥 `SpaceRouteBridge` 满足它，ADMIN-US-237）：当前分区与查询（带 `?`，没有参数时为空串）。
 */
export interface MyChangesAddress {
  /** 当前位置：分区（已离开本页时不再跟）与查询 */
  readonly current: () => { readonly section: string; readonly search: string };
  /** 订阅位置变化（站内跳转只换了查询也通知）；返回退订函数 */
  readonly subscribe: (listener: () => void) => () => void;
}

/** 挂载「我的修改」页的选项，约定同 `mountSyncGroup()`。 */
export interface MyChangesOptions {
  /** 同步工作台内核 */
  readonly workbench: MyChangesWorkbench;
  /** 内核持有的协作控制器 */
  readonly controller: MyChangesController;
  /** 执行一个会改状态的动作（放弃修改）：协作界面的 `perform`，失败交给控制器提示 */
  readonly perform: Perform;
  /** 站内导航：详情里的记录显示名经它跳到实体页 */
  readonly navigate: (path: string) => void;
  /** 当前页签记进地址查询参数 `tab`（刷新后保留）；不给时只在页面内切换 */
  readonly selectTab?: (tab: MyChangesTab) => void;
  /**
   * 站内地址（D-32）：只换了查询的站内跳转——历史页签上点侧栏「我的修改」回到修改页签、带 `version` 的历史地址——也跟着换页签与
   * 选中的版本；不给时只跟浏览器的前进后退（`popstate`）
   */
  readonly address?: MyChangesAddress;
  /** 打开时的页签；缺省读地址查询参数 `tab` */
  readonly tab?: MyChangesTab;
  /** 外壳的移动端判定：为真时列表与详情上下切换；不给时始终左右两栏 */
  readonly mobile?: MobileSignal;
  /** 页底按钮旁条件主动作的挂载点（ADMIN-US-262 挂送审、请求合并与合并到主干）；不给时不渲染，返回卸载函数 */
  readonly mainActions?: (host: HTMLElement) => () => void;
  /** 打开一条变更请求（历史页签里合并版本的「查看变更请求」）；不给时按地址导航到它的版本页签 `/pull/:id?tab=commits` */
  readonly openChangeRequest?: (prId: string) => void;
  /** 应用的翻译函数 */
  readonly translate?: Translate;
  /** 订阅应用的语言切换 */
  readonly subscribeLanguage?: (listener: () => void) => () => void;
}

/** 修改页签的清单里每个实体分组首批渲染的行数，「继续载入」每次再多这么多行。 */
export const myChangesPageSize = 100;

/** 此刻生效的每批行数：生产里是 {@link myChangesPageSize}，用例可经测试时限 `my-changes-page-size` 调小（AC#7）。 */
const pageSize = () => testLimit('my-changes-page-size', myChangesPageSize);

/** 记录的操作在界面上的写法。 */
const operations: Readonly<Record<PendingOperation, { readonly label: string; readonly tone: BadgeTone }>> = {
  insert: { label: operationLabels.insert, tone: 'success' },
  update: { label: operationLabels.update, tone: 'warning' },
  delete: { label: operationLabels.delete, tone: 'error' },
  'insert-delete': { label: operationLabels['insert-delete'], tone: 'ghost' }
};

/** 分支状态的文字，与分支芯片相同（颜色只作辅助，状态一律写出来）。 */
const branchStates: Readonly<Record<Exclude<SyncBranchState, 'trunk'>, string>> = {
  local: '仅在此设备',
  pushed: '已推送',
  'in-review': '审核中',
  merged: '已合并',
  // 已被接替（ADMIN-US-256 AC#4，C09 的词）：同一账号在另一台设备上更新了这条分支
  succeeded: '已被接替',
  // 已归档（ADMIN-US-253 AC#15）：当前分支在另一台设备被归档
  archived: '已归档'
};

/** 要在条目所在的分支上做的动作：另存、放弃并跟上（ADMIN-US-232）与搬到更新后的分支（ADMIN-US-256 AC#4）。 */
const onBranchActions: ReadonlySet<string> = new Set(['fork', 'discard-follow', 'move-successor']);

/** 最近活动的方向。 */
const directions: Readonly<Record<SyncActivity['command'], string>> = {
  push: '推送',
  pull: '拉取',
  check: '检查更新'
};

let pageSequence = 0;

/**
 * 退出确认里点了「先去推送」（ADMIN-US-234 AC#1）：本页只列当前分支，所以挂载时若记下了要切到的分支就切过去。
 *
 * @remarks
 * 已在工作台里时站内导航不会让内核再收到控制器的变化，内核进入工作台时读意图的那一次已经过去；本页是意图的落点，在这里补读。
 * 工作台还在首次载入或定位置时不取，留给内核在定位置之后读；意图读一次即清，两处不会各切一次。
 *
 * @param controller - 内核持有的协作控制器
 */
function followGotoPush(controller: MyChangesController): void {
  const userId = controller.user?.id;
  // 位置还没定（进入工作台的定位置还在进行）时不取，留给内核在定位置之后读（同 `SyncWorkbench` 的同名处理）
  if (!userId || !controller.workspace || !controller.snapshot || controller.spaceLoading || !controller.task) return;
  const taskId = takeGotoPush(window.sessionStorage, userId);
  if (!taskId || controller.task?.context.taskId === taskId) return;
  void controller.openTask(taskId).catch((error: unknown) => controller.failure(error));
}

/**
 * 「我的修改」页的地址：修改页签不带查询参数，历史页签带 `tab=history`，要定位的版本带 `version`（旧的历史页地址 `/history?version=…`
 * 经路由桥换成它）。
 *
 * @param tab - 页签
 * @param version - 历史页签里要选中的版本
 * @returns 站内地址
 */
export function myChangesPath(tab: MyChangesTab, version?: string | null): string {
  const path = workbenchPath('my-changes');
  if (tab !== 'history') return path;
  const query = new URLSearchParams({ tab: 'history' });
  if (version) query.set('version', version);
  return `${path}?${query}`;
}

/**
 * 从地址的查询串读当前页签：只认 `tab=history`，其余都是修改页签。
 *
 * @param search - 地址的查询串（可带 `?`）
 * @returns 页签
 */
export function myChangesTabOf(search: string): MyChangesTab {
  return new URLSearchParams(search).get('tab') === 'history' ? 'history' : 'changes';
}

/**
 * 从地址的查询串读历史页签要选中的版本（`version`）。
 *
 * @param search - 地址的查询串（可带 `?`）
 * @returns 版本标识；没有时为 null
 */
export function myChangesVersionOf(search: string): string | null {
  return new URLSearchParams(search).get('version') || null;
}

/** 页面自己的状态：页签、两份清单与它们的选中行、窄屏时是否在看详情、清单展开了多少行。 */
interface PageView {
  tab: MyChangesTab;
  changes: PendingChanges | null;
  changesRead: boolean;
  incoming: IncomingVersions | null;
  incomingRead: boolean;
  selectedRow: string | null;
  /** 历史页签的选中、勾选与对比 */
  history: HistoryTabState;
  detailOpen: boolean;
  shown: number;
  /** 上次点推送时清单已变（捕获位对不上），已按最新的修改重读 */
  stale: boolean;
  /** 需要处理条目上最近一个动作的结果（ADMIN-US-232），下一个动作开始时清掉 */
  attentionResult: SyncAttentionOutcome | null;
  /** 正在执行动作的条目 */
  attending: string | null;
}

/**
 * 挂载「我的修改」页。
 *
 * @param host - 承载页面的容器元素；卸载时清空
 * @param options - 内核、控制器、导航与页签、移动端判定、翻译与语言订阅
 * @returns 卸载函数
 */
export function mountMyChanges(host: HTMLElement, options: MyChangesOptions): () => void {
  useTranslation(options.translate);
  const { workbench, controller } = options;
  followGotoPush(controller);
  const id = `my-changes-${++pageSequence}`;
  const view: PageView = {
    tab: options.tab ?? myChangesTabOf(window.location.search),
    changes: null,
    changesRead: false,
    incoming: null,
    incomingRead: false,
    selectedRow: null,
    history: historyTabState(myChangesVersionOf(window.location.search)),
    detailOpen: false,
    shown: pageSize(),
    stale: false,
    attentionResult: null,
    attending: null
  };
  let disposed = false;
  /** 当前清单的自动摘要；用户改过说明（与摘要不同）之后清单再变也不覆盖他的说明。 */
  let summary = '';
  let edited = false;
  const compact = () => !!options.mobile?.value;

  const root = element('section', '', '');
  root.dataset['testid'] = 'my-changes';
  const top = element('div', '', 'flex min-w-0 flex-col');
  const sidebarTop = element('div', '', 'flex min-w-0 shrink-0 flex-col');
  // 列表收缩包裹（不撑满左栏）：提交没几条时高度跟随真实条数、推送框紧贴内容；多时收缩到可用空间、内部滚动，推送框仍贴底
  const sidebarList = element('div', '', 'min-h-0 min-w-0 shrink overflow-y-auto');
  sidebarList.dataset['testid'] = 'my-changes-sidebar-list';
  const sidebar = element('aside', '', 'relative flex min-h-0 min-w-0 flex-col bg-base-100');
  sidebar.dataset['testid'] = 'my-changes-sidebar';
  sidebar.setAttribute('aria-label', tx('修改与历史'));
  const main = element('div', '', 'flex min-h-0 min-w-0 flex-col overflow-y-auto bg-base-100');
  const columns = element('div', '', '');
  columns.style.setProperty('--my-changes-aside', `${storedAsideWidth()}px`);
  const resizer = asideResizer(columns);
  // 筛选框与说明框常驻：重绘不换掉它们，输入、光标与焦点都不丢
  const filter = element('input', '', 'grow');
  filter.type = 'search';
  filter.dataset['testid'] = 'my-changes-filter';
  filter.addEventListener('input', () => render());
  const filterField = element(
    'label',
    '',
    'input input-sm flex w-full items-center gap-2 border-base-300 bg-base-100 focus-within:outline-primary'
  );
  filterField.append(icon('search', 'size-3.5 opacity-60'), filter);
  const filterBar = element('div', '', 'border-b border-base-300 bg-base-200/60 px-2 py-2');
  filterBar.append(filterField);
  const message = element(
    'textarea',
    '',
    'textarea textarea-sm w-full resize-none border-base-300 bg-base-100 leading-snug'
  );
  message.dataset['testid'] = 'my-changes-message';
  message.rows = 3;
  message.addEventListener('input', () => {
    edited = message.value !== summary;
  });
  const messageLabel = element('span', '', 'sr-only');
  const avatarSlot = element('span', '', 'mt-1 shrink-0');
  const messageField = element('label', '', 'flex w-full min-w-0 items-start gap-2');
  messageField.append(messageLabel, avatarSlot, message);
  const footerTail = element('div', '', 'flex min-w-0 flex-col gap-2');
  const footer = element(
    'footer',
    '',
    'flex min-w-0 shrink-0 flex-col gap-2 border-t border-base-300 bg-base-200/60 p-3'
  );
  footer.dataset['testid'] = 'my-changes-footer';
  footer.append(messageField, footerTail);
  root.append(top, columns);
  host.replaceChildren(root);
  const mainActions = element('div', '', 'flex flex-wrap items-center gap-2');
  mainActions.dataset['testid'] = 'my-changes-main-actions';
  const unmountMainActions = options.mainActions?.(mainActions);

  const render = () => {
    if (disposed) return;
    const state = workbench.state;
    const focus = focusKeyIn(root);
    const narrow = compact();
    root.dataset['tab'] = view.tab;
    root.className =
      narrow ?
        'mt-3 flex min-w-0 flex-col overflow-hidden rounded-box border border-base-300'
      : 'mt-3 flex h-full min-h-[32rem] min-w-0 flex-col overflow-hidden rounded-box border border-base-300';
    top.replaceChildren(headerView(state), attentionView(state));
    columns.className =
      narrow ?
        'flex min-w-0 flex-col border-t border-base-300'
      : 'grid min-h-0 min-w-0 flex-1 grid-cols-[var(--my-changes-aside)_minmax(0,1fr)] border-t border-base-300';
    sidebar.classList.toggle('border-e', !narrow);
    sidebar.classList.toggle('border-base-300', !narrow);
    // 窄屏只有一栏：列表或详情，另一栏不在文档里
    const shown = narrow ? [view.detailOpen ? main : sidebar] : [sidebar, main];
    if (columns.children.length !== shown.length || shown.some((node, index) => columns.children[index] !== node))
      columns.replaceChildren(...shown);
    sidebarTop.replaceChildren(tabs(state));
    if (view.tab === 'changes') renderChanges(state);
    else renderHistory(state);
    refocus(root, focus);
  };

  // —— 需要处理（ADMIN-US-232）——
  /**
   * 需要处理区块（照 GitHub Desktop 窗口顶部的横幅）：标题与数量（快照里的条目数），没有条目时只是一行灰字；有条目时整块提亮并列出卡片与
   * 最近一个动作的结果。在两栏之上，两个页签都看得到。
   */
  const attentionView = (state: SyncWorkbenchState): HTMLElement => {
    const items = state.attention;
    const node = element(
      'section',
      '',
      items.length || view.attentionResult ?
        'flex flex-col gap-2 border-t border-base-300 bg-warning/5 px-4 py-3'
      : 'flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-base-300 px-4 py-1.5'
    );
    node.dataset['testid'] = 'my-changes-attention';
    node.setAttribute('aria-labelledby', `${id}-attention`);
    const title = element('h3', '', 'flex items-center gap-2 text-xs font-semibold');
    title.id = `${id}-attention`;
    const count = element(
      'span',
      String(items.length),
      `badge badge-xs ${items.length ? 'badge-warning' : 'badge-ghost'}`,
      true
    );
    count.dataset['testid'] = 'my-changes-attention-count';
    title.append(
      icon(items.length ? 'triangle-alert' : 'circle-check', 'size-3.5'),
      element('span', '需要处理'),
      count
    );
    node.append(title);
    if (view.attentionResult) node.append(attentionResult(view.attentionResult));
    if (!items.length) {
      node.append(element('p', '没有需要处理的事项', 'text-xs text-base-content/70'));
      return node;
    }
    const list = element('ul', '', 'flex flex-col gap-2');
    list.dataset['testid'] = 'my-changes-attention-list';
    list.append(...items.map(item => attentionCard(item, cardOptions)));
    node.append(list);
    return node;
  };
  /** 卡片的判定与执行：离线原因由卡片判定，其余（进行中、不在这条分支上、同分支有结果不确定的请求）在这里。 */
  const cardOptions = {
    id,
    online: () => workbench.state.online,
    blocked: (item: AttentionItem, action: AttentionAction) => attentionBlocked(item, action),
    act: (item: AttentionItem, action: AttentionAction, opener: HTMLElement) => void attend(item, action, opener)
  };
  const attentionBlocked = (item: AttentionItem, action: AttentionAction): string | null => {
    const state = workbench.state;
    if (view.attending) return tx('正在处理另一项，结束后可用');
    // 本机副本需要修复（ADMIN-US-236）：搬到新分支、重新载入与继续修复的停用原因由内核判定（与执行时再判的是同一个）
    if (item.kind === 'local-copy') return workbench.localCopyBlocked(item, action.id);
    const discarding = action.id === 'discard' || action.id === 'discard-follow';
    if (discarding && (!view.changes || (state.pushable > 0 && view.changes.rows.length === 0))) {
      return tx('正在读取改动…');
    }
    if (!onBranchActions.has(action.id)) return null;
    // 另存、放弃并跟上与搬到更新后的分支（ADMIN-US-256）都要在这条分支上做：要从它的历史另起分支、导入云端版本
    // 同一条分支上结果不确定的请求不拦这些动作（D-29，契约 C13）
    return item.branchId === state.branch?.id ?
        null
      : tx('先在分支菜单里切到分支「{v0}」，再在这里处理', { v0: item.branchName ?? '' });
  };
  /** 本页有没有未保存的输入：有时拦下（交给控制器写明原因），焦点回到表单（AC#11）。 */
  const savedBefore = (): boolean => {
    try {
      controller.ensureSaved();
      return true;
    } catch (error) {
      void controller.failure(error);
      focusOpenForm();
      return false;
    }
  };
  /** 点了条目上的一个动作：另存、放弃并跟上、搬到新分支与不带版本的重新发送先开确认框，其余直接执行。 */
  const attend = async (item: AttentionItem, action: AttentionAction, opener: HTMLElement) => {
    // 搬到更新后的分支（ADMIN-US-256 AC#4）会换到接替分支，逐项选择后搬到新分支（AC#7）会换到新分支：开始前同样先拦本页的未保存输入；
    // 不弹确认框，有冲突时由内核开冲突处理
    if ((action.id === 'move-successor' || action.id === 'move-resolve') && !savedBefore()) return;
    if (
      action.id === 'fork' ||
      action.id === 'discard-follow' ||
      action.id === 'discard' ||
      action.id === 'move-mirror'
    ) {
      // 会换分支或丢掉修改：开始前先拦本页的未保存输入，不弹确认框，焦点回到表单（AC#11）。搬到新分支（ADMIN-US-236）同样要先卸载
      // 编辑界面：这里回得到表单，先保存或取消，不在确认框里放弃输入
      try {
        controller.ensureSaved();
      } catch (error) {
        await controller.failure(error);
        focusOpenForm();
        return;
      }
      if (action.id === 'fork') forkDialog(item, opener);
      else if (action.id === 'move-mirror') moveMirrorDialog(item, action, opener);
      // 已合并分支上的放弃（ADMIN-US-235 AC#4）：不是平台的放弃，原分支是终态，说法另写
      else if (item.kind === 'merged') discardDialog(item, opener, mergedDiscard, await mergedRows(item));
      else discardDialog(item, opener, discardVariants[action.id], view.changes?.rows);
      return;
    }
    if (action.id === 'reload' || action.id === 'resume') {
      // 重新载入本机副本（ADMIN-US-236 步骤二）：修复对话框逐步执行；本页有未保存的输入时不开始，焦点回到表单
      try {
        const reload = controller.reloadCopy();
        void openReloadDialog({ reload, resume: action.id === 'resume', schema: () => controller.schema() });
      } catch (error) {
        await controller.failure(error);
        focusOpenForm();
      }
      return;
    }
    if (action.id === 'export') {
      // 权限变化条目的导出（ADMIN-US-233）：与修改页签的「导出修改清单」同一份清单，不改任何修改
      exportChanges(view.changes);
      return;
    }
    if (action.id === 'resend' && !versionedResend(item)) {
      resendDialog(item, opener);
      return;
    }
    await runAttend(item, action);
  };
  /** 结果不确定的这一条是不是带版本的命令（推送、另存）：重新发送送出的是同一个版本，不会重复生效，不用再确认。 */
  const versionedResend = (item: AttentionItem): boolean => {
    const operationId = operationIdOf(item);
    const request = controller.pendingRequests().find(value => value.operationId === operationId);
    return !!request && versionedCommands.includes(request.type);
  };
  const runAttend = async (item: AttentionItem, action: AttentionAction, input: { name?: string } = {}) => {
    view.attending = item.id;
    view.attentionResult = null;
    render();
    const outcome = await workbench.attend(item, action.id, input);
    if (disposed) return;
    view.attending = null;
    view.attentionResult = outcome;
    render();
    root.querySelector<HTMLElement>('[data-testid="attention-result"]')?.focus();
  };
  /**
   * 另存为新分支的确认框（AC#2）：写明会上传的修改项数，以及新分支一经上传、工作台里有查看权的成员都能看到；名称默认「原分支名
   * （分叉）」。
   */
  const forkDialog = (item: AttentionItem, opener: HTMLElement) => {
    const state = workbench.state;
    const { dialog, box, close } = modal('另存为新分支', { icon: 'git-fork' });
    dialog.dataset['testid'] = 'attention-fork-dialog';
    box.append(
      element(
        'p',
        tx(
          '将把这条分支上 {v0} 项未推送的修改上传成一条新分支，并切到新分支；新分支一经上传，工作台里有查看权的成员都能看到。原分支随后跟上云端，原变更请求仍对应原分支。',
          { v0: state.pushable }
        ),
        'text-sm',
        true
      )
    );
    const name = input('新分支名称', tx('{v0}（分叉）', { v0: item.branchName ?? '' }), 'text', { size: 'md' });
    name.control.dataset['testid'] = 'attention-fork-name';
    box.append(name.wrapper);
    const cancel = button(
      '取消',
      () => {
        close();
        opener.focus();
      },
      false,
      { tone: 'ghost' }
    );
    cancel.dataset['testid'] = 'attention-fork-cancel';
    const confirm = button(
      '另存为新分支',
      () => {
        close();
        return runAttend(item, attentionAction(item, 'fork'), { name: name.control.value });
      },
      false,
      { tone: 'primary', icon: 'git-fork' }
    );
    confirm.dataset['testid'] = 'attention-fork-confirm';
    box.append(modalActions(cancel, confirm));
    dialog.addEventListener('cancel', () => opener.focus());
    dialog.showModal();
  };
  /**
   * 「搬到新分支」的确认框（ADMIN-US-236 AC#2）：与 `mirror-dirty` 遮罩上的第二步同一份说明（`repair-dialog.ts`）——写明搬几条（条目
   * 登记时的条数）、搬到哪条新分支（「找回」加按界面语言写的日期与时间）、搬完回到原来的位置、全程在此设备上完成。返回不执行、焦点回到
   * 按钮；确认后带着确认框里的同一个名称交给内核。
   */
  const moveMirrorDialog = (item: AttentionItem, action: AttentionAction, opener: HTMLElement) => {
    const count = item.values?.['v0'];
    if (typeof count !== 'number') throw new Error(`attention item ${item.id} has no change count`);
    const name = mirrorMoveName(Date.now());
    const { dialog, box, close } = modal('搬到新分支', { icon: 'git-branch' });
    dialog.dataset['testid'] = 'attention-move-mirror-dialog';
    const cancel = async () => {
      close();
      opener.focus();
    };
    const accept = async () => {
      close();
      await runAttend(item, action, { name });
    };
    box.append(...mirrorMoveConfirm({ count, name, unsaved: false, cancel, accept }));
    dialog.addEventListener('cancel', () => opener.focus());
    dialog.showModal();
  };
  /**
   * 丢掉这条分支全部未推送修改的确认框：分叉条目的「放弃本机修改并跟上」（ADMIN-US-232 AC#3）与权限变化条目的「放弃修改」
   * （ADMIN-US-233 AC#3）。逐条列出将丢失的记录与字段的改前→改后（含上次未完成上传的版本里的），项数即 ↑N；取消零变化。
   */
  const discardDialog = (
    item: AttentionItem,
    opener: HTMLElement,
    variant: DiscardVariant,
    rows: readonly PendingRow[] | undefined
  ) => {
    const schema = controller.schema();
    if (!rows) return;
    const { dialog, box, close } = modal(variant.title, { icon: 'undo-2', description: variant.description });
    dialog.dataset['testid'] = 'attention-discard-dialog';
    box.append(element('p', tx('将丢失 {v0} 条记录的修改：', { v0: rows.length }), 'text-sm font-medium', true));
    const list = element('ul', '', 'max-h-72 space-y-2 overflow-y-auto text-sm');
    for (const row of rows) {
      const line = element('li', '', 'space-y-1');
      line.dataset['testid'] = 'attention-discard-row';
      line.dataset['entity'] = row.entity;
      line.dataset['recordId'] = row.recordId;
      const heading = element('div', '', 'flex flex-wrap items-center gap-2');
      heading.append(
        userElement('span', recordName(row, schema), 'font-medium'),
        badge(operations[row.operation].label, operations[row.operation].tone)
      );
      line.append(heading, fieldChanges(row, schema));
      list.append(line);
    }
    box.append(list);
    const cancel = button(
      '取消',
      () => {
        close();
        opener.focus();
      },
      false,
      { tone: 'ghost' }
    );
    cancel.dataset['testid'] = 'attention-discard-cancel';
    const confirm = button(
      variant.confirm,
      () => {
        close();
        return runAttend(item, attentionAction(item, variant.action));
      },
      false,
      { tone: 'danger', icon: 'undo-2' }
    );
    confirm.dataset['testid'] = 'attention-discard-confirm';
    box.append(modalActions(cancel, confirm));
    dialog.addEventListener('cancel', () => opener.focus());
    dialog.showModal();
  };
  /**
   * 已合并分支条目要丢掉的修改（ADMIN-US-235 AC#4）：就是当前分支时取本页的清单；停在别处（例如在分支菜单里选了「主干」）时读那条分支的。
   */
  const mergedRows = async (item: AttentionItem): Promise<readonly PendingRow[] | undefined> =>
    item.branchId && item.branchId !== controller.task?.context.taskId ?
      controller.branchRows(item.branchId)
    : view.changes?.rows;
  /**
   * 不带版本的请求超过期限后的重新发送（AC#13）：先确认，写明可能重复生效，并给出查看云端现状的入口（对应的变更请求或讨论）。
   */
  const resendDialog = (item: AttentionItem, opener: HTMLElement) => {
    const operationId = operationIdOf(item);
    const request = controller.pendingRequests().find(value => value.operationId === operationId);
    const { dialog, box, close } = modal('重新发送', { icon: 'send' });
    dialog.dataset['testid'] = 'attention-resend-dialog';
    box.append(
      element(
        'p',
        tx('这次{v0}可能已经生效：重新发送可能让它重复生效（例如重复发表同一条评论）。先查看云端现状再决定。', {
          v0: tx(commandName(request?.type ?? ''))
        }),
        'text-sm',
        true
      )
    );
    const prId = typeof request?.command?.['prId'] === 'string' ? request.command['prId'] : null;
    const look = button(
      prId ? '查看该讨论' : '查看变更请求',
      () => {
        close();
        options.navigate(prId ? changeRequestPath(prId) : changeRequestsPath());
      },
      false,
      { tone: 'ghost', icon: 'eye' }
    );
    look.dataset['testid'] = 'attention-resend-view';
    const cancel = button(
      '取消',
      () => {
        close();
        opener.focus();
      },
      false,
      { tone: 'ghost' }
    );
    cancel.dataset['testid'] = 'attention-resend-cancel';
    const confirm = button(
      '重新发送',
      () => {
        close();
        return runAttend(item, attentionAction(item, 'resend'));
      },
      false,
      { tone: 'primary', icon: 'send' }
    );
    confirm.dataset['testid'] = 'attention-resend-confirm';
    box.append(modalActions(look, cancel, confirm));
    dialog.addEventListener('cancel', () => opener.focus());
    dialog.showModal();
  };

  // —— 页签 ——
  /** 左栏上方的两个页签（照 GitHub Desktop 的 Changes / History）：修改带 ↑N，历史带 ↓N（为 0 时不显示数字）。 */
  const tabs = (state: SyncWorkbenchState): HTMLElement => {
    const items: TabItem<MyChangesTab>[] = [
      { id: 'changes', label: '修改', count: state.pushable, quietCount: true, tone: 'primary' },
      { id: 'history', label: '历史', count: state.pullable ?? 0, quietCount: true, tone: 'primary' }
    ];
    const list = tabList('我的修改', id, items, view.tab, chooseTab);
    list.className = 'grid shrink-0 grid-cols-2 border-b border-base-300 bg-base-100';
    for (const tab of list.querySelectorAll<HTMLElement>('[role="tab"]')) {
      const name = tab.id.slice(`${id}-tab-`.length);
      const active = name === view.tab;
      tab.className =
        active ?
          'relative flex h-10 items-center justify-center gap-1.5 text-sm font-semibold text-base-content after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] after:rounded-t after:bg-primary'
        : 'relative flex h-10 items-center justify-center gap-1.5 text-sm text-base-content/70 hover:text-base-content';
      tab.dataset['testid'] = 'my-changes-tab';
      tab.dataset['tab'] = name;
      tab.dataset['focusKey'] = `tab:${name}`;
    }
    return list;
  };
  const chooseTab = (tab: MyChangesTab, focus: boolean) => {
    if (tab !== view.tab) {
      view.tab = tab;
      view.detailOpen = false;
      options.selectTab?.(tab);
    }
    render();
    if (focus) refocus(root, `tab:${tab}`);
  };
  /** 左栏：页签、页签面板（列表滚动）与修改页签底部的推送框。 */
  const fillSidebar = (panel: HTMLElement, footerShown: boolean) => {
    sidebarList.replaceChildren(panel);
    const parts: HTMLElement[] = [sidebarTop];
    if (view.tab === 'changes') parts.push(filterBar);
    parts.push(sidebarList);
    if (footerShown) parts.push(footer);
    if (!compact()) parts.push(resizer);
    sidebar.replaceChildren(...parts);
  };
  /** 右栏：详情；窄屏时第一项是「返回列表」。 */
  const fillMain = (label: string, ...content: HTMLElement[]) => {
    main.dataset['testid'] = 'my-changes-detail';
    main.setAttribute('aria-label', tx(label));
    main.setAttribute('role', 'region');
    main.replaceChildren(...(compact() ? [backButton()] : []), ...content);
  };

  // —— 修改页签 ——
  const renderChanges = (state: SyncWorkbenchState) => {
    const panel = tabPanel(id, 'changes', 'flex min-w-0 flex-col');
    const data = view.changes;
    // 没有修改时不显示筛选框（照 GitHub Desktop：列表空时只有表头）
    filterBar.hidden = !data?.rows.length;
    filter.setAttribute('aria-label', tx('筛选修改'));
    filter.placeholder = tx('筛选修改');
    if (!view.changesRead) panel.append(loading());
    else {
      if (view.stale) panel.append(staleNotice());
      panel.append(...staleNote(), ...deviceOnlyNote(), ...readonlyNote(data));
      if (data?.unfinished.length) panel.append(unfinishedView(data.unfinished));
      panel.append(listHeader(data), data?.rows.length ? pendingList(data) : emptyList());
    }
    fillSidebar(panel, true);
    renderFooter(state);
    fillMain('修改详情', ...changeDetail(data, state));
  };
  /** 列表表头（照 GitHub Desktop 的「N changed files」）：项数，右边是导出修改清单与放弃修改。 */
  const listHeader = (data: PendingChanges | null): HTMLElement => {
    const node = element(
      'div',
      '',
      'flex min-w-0 items-center gap-1 border-b border-base-300 bg-base-200/60 px-3 py-1.5 text-xs font-semibold'
    );
    const count = data?.rows.length ?? 0;
    const label = element('span', tx('{v0} 项修改', { v0: count }), 'min-w-0 flex-1 truncate', true);
    label.dataset['testid'] = 'my-changes-count';
    node.append(label);
    if (data?.rows.length) node.append(exportButton(data));
    if (data?.worktree.length) node.append(discardButton(data));
    return node;
  };
  /** 导出修改清单（ADMIN-US-234 AC#4）：当前分支的清单（含上次未完成上传的版本）在本机生成 CSV 下载；离线可用，不改任何修改与计数。 */
  const exportButton = (data: PendingChanges): HTMLElement => {
    const node = button('导出修改清单', () => exportChanges(data), false, {
      tone: 'ghost',
      icon: 'download',
      size: 'xs',
      iconOnly: true
    });
    node.dataset['testid'] = 'unpushed-export';
    node.dataset['branchId'] = controller.task?.context.taskId ?? '';
    return node;
  };
  const exportChanges = (data: PendingChanges | null): void => {
    if (!data?.rows.length || !controller.task) return;
    downloadUnpushed([{ name: controller.task.name, rows: data.rows }], controller.schema());
  };
  /** 长期未推送提醒（ADMIN-US-234 AC#8）：常驻在这一页，直到推送或放弃修改；导出沿用 `unpushed-export`。 */
  const staleNote = (): HTMLElement[] => {
    const stale = workbench.stale;
    if (!stale) return [];
    const node = staleReminder(stale, { failed: message => void controller.failure(new Error(message)) });
    node.classList.add('m-2');
    return [node];
  };
  /**
   * 「未推送 n 项，只存在于此设备」（ADMIN-US-234 AC#3）：与上下文条同一句，项数取 ↑N，推送完归零即不出现。浏览器没有准许持久存储时
   * 紧接着写明可能被自动清理（AC#10）；获准的那句只写在「此设备上的数据」里。
   */
  const deviceOnlyNote = (): HTMLElement[] => {
    const count = workbench.state.pushable;
    if (!count) return [];
    const node = element('p', '', 'border-b border-base-300 px-3 py-2 text-xs text-base-content/70');
    node.setAttribute('role', 'status');
    node.append(unpushedDeviceOnly(count));
    if (workbench.persisted === false) node.append(document.createTextNode(tx('；')), persistenceNote(false));
    return [node];
  };
  /** 降权后仍保留修改的成员（ADMIN-US-233）：照常列出，写明恢复编辑权后可以推送。 */
  const readonlyNote = (data: PendingChanges | null): HTMLElement[] => {
    const access = workbench.access;
    // 推送行判为停用、原因是没有编辑权（ADMIN-US-242：查功能权限表，授权未知时由推送的停用原因写明）
    const push = access.feature('push');
    if (!data?.rows.length || push.state === 'available' || push.reason !== 'no-edit') return [];
    const node = element(
      'p',
      tx('你现在是{v0}，修改保留在此设备；恢复编辑权后可以推送', { v0: tx(roleLabel(access.role ?? 'custom')) }),
      'border-b border-base-300 bg-base-200 px-3 py-2 text-xs',
      true
    );
    node.dataset['testid'] = 'my-changes-readonly';
    node.setAttribute('role', 'status');
    return [node];
  };
  /** 没有修改时左栏的列表区只留一句（详情在右栏）。 */
  const emptyList = (): HTMLElement =>
    element('p', '保存的修改会列在这里，推送之前可以逐条核对', 'px-3 py-4 text-xs text-base-content/70');
  /** 按实体分组的待推送清单（`role="listbox"`）：一条记录一行，每组先列 {@link myChangesPageSize} 行；筛选框按显示名过滤。 */
  const pendingList = (data: PendingChanges): HTMLElement => {
    const wrapper = element('div', '', 'flex min-w-0 flex-col');
    const list = element('div', '', 'flex min-w-0 flex-col');
    list.dataset['testid'] = 'my-changes-list';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', tx('未推送的修改'));
    const schema = controller.schema();
    const needle = filter.value.trim().toLowerCase();
    const matches = (row: PendingRow) => !needle || recordName(row, schema).toLowerCase().includes(needle);
    let more = false;
    [...groupByEntity(data.rows)].forEach(([entity, rows], index) => {
      const shown = rows.filter(matches).slice(0, view.shown);
      more ||= shown.length < rows.filter(matches).length;
      if (!shown.length) return;
      const heading = tx('{v0}（{v1}）', { v0: tx(entityText(entity)), v1: rows.length });
      list.append(
        optionGroup(
          `${id}-group-${index}`,
          heading,
          entity,
          shown.map(row => pendingOption(row, schema))
        )
      );
    });
    if (!list.childElementCount)
      list.append(element('p', '没有符合筛选的修改', 'px-3 py-4 text-xs text-base-content/70'));
    rove(list);
    listboxKeys(list, (node, open) => selectRow(node.dataset['key']!, open));
    wrapper.append(list);
    if (more)
      wrapper.append(
        loadMore('pending', () => {
          view.shown += pageSize();
          render();
        })
      );
    return wrapper;
  };
  const pendingOption = (row: PendingRow, schema: SchemaManifest | undefined): HTMLElement => {
    const node = option(`row:${row.key}`, row.key === selectedRowKey());
    node.dataset['testid'] = 'my-changes-row';
    node.dataset['entity'] = row.entity;
    node.dataset['recordId'] = row.recordId;
    node.dataset['operation'] = row.operation;
    node.dataset['key'] = row.key;
    node.append(userElement('span', recordName(row, schema), 'min-w-0 flex-1 truncate'), statusMark(row.operation));
    node.addEventListener('click', () => selectRow(row.key, true));
    return node;
  };
  /** 选中的行：用户选过的那一行；没选过时宽屏默认第一行（照 GitHub Desktop），窄屏不选。 */
  const selectedRowKey = (): string | null => {
    const rows = view.changes?.rows ?? [];
    if (view.selectedRow && rows.some(row => row.key === view.selectedRow)) return view.selectedRow;
    return compact() ? null : (rows[0]?.key ?? null);
  };
  const selectRow = (key: string, open: boolean) => {
    view.selectedRow = key;
    if (open && compact()) view.detailOpen = true;
    render();
    focusSelection(`row:${key}`);
  };
  /** 选中之后：窄屏进了详情时焦点到「返回列表」，否则留在这一行。 */
  const focusSelection = (key: string) => {
    if (view.detailOpen) root.querySelector<HTMLElement>('[data-testid="my-changes-back"]')?.focus();
    else refocus(root, key);
  };
  /** 右栏（修改页签）：选中记录的字段差异；没有修改时是空态与建议的下一步。 */
  const changeDetail = (data: PendingChanges | null, state: SyncWorkbenchState): HTMLElement[] => {
    if (!view.changesRead) return [loading()];
    if (!data?.rows.length) return [changesEmpty(state)];
    const row = data.rows.find(item => item.key === selectedRowKey());
    if (!row) return [element('p', '选一条修改，查看字段的改前与改后', 'p-6 text-sm text-base-content/70')];
    const schema = controller.schema();
    const head = element(
      'div',
      '',
      'flex min-w-0 flex-wrap items-center gap-2 border-b border-base-300 bg-base-200/60 px-4 py-2'
    );
    head.append(
      recordHeading(row, schema),
      element('span', tx(entityText(row.entity)), 'text-xs text-base-content/70', true),
      badge(operations[row.operation].label, operations[row.operation].tone)
    );
    const body = element('div', '', 'flex min-w-0 flex-col gap-3 p-4');
    if (data.inUnfinished.has(row.key))
      body.append(element('p', '这条记录在上次未完成上传的版本里也有修改', 'text-sm text-base-content/70'));
    body.append(fieldChanges(row, schema));
    return [head, body];
  };
  /**
   * 没有未推送的修改（照 GitHub Desktop 的「No local changes」）：大标题与一句说明，下面是建议的下一步——有待拉取的版本时拉取、去概览浏览
   * 与修改数据、去分支页管理分支。从来没有编辑权的成员写明不能修改数据。
   */
  const changesEmpty = (state: SyncWorkbenchState): HTMLElement => {
    const access = workbench.access;
    const write = access.feature('write');
    const readonly = write.state !== 'available' && write.reason === 'missing-permission';
    const node = element('section', '', 'mx-auto flex w-full max-w-2xl flex-col gap-5 px-6 py-10');
    node.dataset['testid'] = 'my-changes-empty';
    const heading = element('div', '', 'flex items-end gap-4');
    const text = element('div', '', 'min-w-0 flex-1');
    text.append(
      readonly ?
        element(
          'h2',
          tx('你在工作台是{v0}，不能修改数据', { v0: tx(roleLabel(access.role ?? 'custom')) }),
          'text-2xl font-light',
          true
        )
      : element('h2', '没有未推送的修改', 'text-3xl font-light'),
      element('p', '这条分支上没有还没推送的修改。下面是一些可以接着做的事：', 'mt-1 text-sm text-base-content/70')
    );
    heading.append(text, icon(readonly ? 'lock' : 'file-diff', 'size-16 text-base-content/20'));
    node.append(heading, suggestions(state, readonly));
    return node;
  };
  /** 建议的下一步：一张张卡片，左边标题与说明、右边一个按钮。 */
  const suggestions = (state: SyncWorkbenchState, readonly: boolean): HTMLElement => {
    const list = element('div', '', 'flex flex-col divide-y divide-base-300 rounded-box border border-base-300');
    list.dataset['testid'] = 'my-changes-suggestions';
    if (state.pullable) {
      const reason = state.pullDisabledReason;
      list.append(
        suggestion(
          tx('拉取 {v0} 个版本', { v0: state.pullable }),
          tx('云端有此设备尚未拉取的版本，拉取后实体页显示最新的数据'),
          '拉取',
          'cloud-download',
          'my-changes-suggest-pull',
          () => (reason ? undefined : options.perform(() => state.pull())),
          reason ? reasonText(reason) : null
        )
      );
    }
    if (!readonly)
      list.append(
        suggestion(
          tx('在实体页修改数据'),
          tx('保存即进入当前分支，修改会列在左边，推送之前可以逐条核对'),
          '打开概览',
          'layout-dashboard',
          'my-changes-suggest-browse',
          () => options.navigate(workbenchPath('dashboard')),
          null
        )
      );
    list.append(
      suggestion(
        tx('管理分支'),
        tx('查看我的分支与团队分支，切换、改名、归档或删除'),
        '打开分支页',
        'git-branch',
        'my-changes-suggest-branches',
        () => options.navigate(workbenchPath('branches')),
        null
      )
    );
    return list;
  };
  /** 一张建议卡片：标题与说明是已翻译的文字。 */
  const suggestion = (
    title: string,
    description: string,
    label: string,
    name: IconName,
    testid: string,
    run: () => void,
    blocked: string | null
  ) => {
    const card = element(
      'article',
      '',
      'flex flex-wrap items-center gap-4 bg-base-100 px-5 py-4 first:rounded-t-box last:rounded-b-box'
    );
    const copy = element('div', '', 'min-w-0 flex-1');
    copy.append(
      element('h3', title, 'text-sm font-semibold', true),
      element('p', description, 'text-sm text-base-content/70', true)
    );
    const action = button(label, run, false, { icon: name, size: 'sm', testid });
    action.dataset['focusKey'] = testid;
    if (blocked) {
      action.setAttribute('aria-disabled', 'true');
      action.setAttribute('aria-description', blocked);
      action.title = blocked;
      action.classList.add('btn-disabled', 'pointer-events-auto');
    }
    card.append(copy, action);
    return card;
  };
  const recordHeading = (row: PendingRow, schema: SchemaManifest | undefined): HTMLElement => {
    const heading = element('h3', '', 'min-w-0 text-sm font-semibold');
    const name = recordName(row, schema);
    if (row.operation === 'delete' || row.operation === 'insert-delete') {
      heading.append(userElement('span', name, 'break-all'));
      return heading;
    }
    const path = recordPath(row);
    const link = userElement('a', name, 'link link-primary break-all');
    link.href = path;
    link.title = tx('打开这条记录所在的实体页，只看这一条');
    link.dataset['testid'] = 'my-changes-open';
    link.dataset['focusKey'] = 'open';
    link.addEventListener('click', event => {
      event.preventDefault();
      options.navigate(path);
    });
    heading.append(link);
    return heading;
  };
  const backButton = (): HTMLElement => {
    const node = button('返回列表', back, false, { tone: 'ghost', size: 'xs', icon: 'arrow-left' });
    node.dataset['testid'] = 'my-changes-back';
    node.dataset['focusKey'] = 'back';
    node.classList.add('m-2', 'self-start');
    return node;
  };
  const back = () => {
    view.detailOpen = false;
    render();
    refocus(root, view.tab === 'changes' ? `row:${view.selectedRow}` : `version:${view.history.selected}`);
  };
  /** 上次未完成上传的版本：说明、存成时间与所含记录数；「重试」按原幂等键重发，停用原因同推送。 */
  const unfinishedView = (versions: readonly UnfinishedVersion[]): HTMLElement => {
    const node = element(
      'section',
      '',
      'flex flex-col gap-2 border-b border-warning/60 bg-warning/5 px-3 py-2 text-xs'
    );
    node.dataset['testid'] = 'my-changes-unfinished';
    node.append(element('h3', '上次未完成上传的版本', 'font-semibold'));
    const list = element('ul', '', 'flex flex-col gap-1');
    list.append(...versions.map(unfinishedItem));
    node.append(list);
    if (controller.uploadExpired())
      node.append(
        element('p', '上次的推送已超过自动重试期限，请先核对云端版本；重试即按原请求再发一次', 'text-warning-content')
      );
    node.append(
      guardedRow(
        { text: '重试', testid: 'my-changes-retry', icon: 'refresh-cw', reasonId: `${id}-retry-reason` },
        () => workbench.state.pushDisabledReason,
        () => void workbench.retryUpload()
      )
    );
    return node;
  };
  const discardButton = (data: PendingChanges): HTMLElement => {
    const node = button('放弃修改', () => confirmDiscard(data), false, {
      tone: 'ghost',
      icon: 'undo-2',
      size: 'xs',
      iconOnly: true
    });
    node.dataset['testid'] = 'my-changes-discard';
    node.dataset['focusKey'] = 'my-changes-discard';
    return node;
  };
  /**
   * 放弃之前确认（ADMIN-US-221 AC#3 的行为，入口自上下文区迁来）：逐条列出会丢掉修改的记录，未完成上传的版本里也改过的写明放弃后
   * 仍计入待推送；有未保存的输入时不弹框，拦下并把焦点放回表单。
   */
  const confirmDiscard = (data: PendingChanges): void => {
    try {
      controller.ensureSaved();
    } catch (error) {
      void controller.failure(error);
      focusOpenForm();
      return;
    }
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const schema = controller.schema();
    const { dialog, box, close } = modal('放弃修改', {
      icon: 'undo-2',
      description: '还没存成版本的修改会全部撤回，列表与表单回到这条分支上次存成的版本；放弃后不能恢复。'
    });
    dialog.dataset['testid'] = 'my-changes-discard-dialog';
    box.append(
      element('p', tx('将丢失 {v0} 条记录的修改：', { v0: data.worktree.length }), 'text-sm font-medium', true)
    );
    const list = element('ul', '', 'max-h-60 list-disc space-y-1 overflow-y-auto ps-5 text-sm');
    // 显示名按清单里同一条记录的整行找：工作树只改了说明时，名称在未完成上传的版本里（AC#8、AC#15）
    list.append(
      ...data.worktree.map(row =>
        discardItem(
          row,
          schema,
          data.inUnfinished.has(row.key),
          data.rows.filter(item => item.key === row.key)
        )
      )
    );
    box.append(list);
    if (data.unfinished.length)
      box.append(element('p', '上次未完成上传的版本不受影响，仍计入待推送', 'text-sm text-base-content/70'));
    const cancel = button(
      '取消',
      () => {
        close();
        opener?.focus();
      },
      false,
      { tone: 'ghost' }
    );
    cancel.dataset['testid'] = 'my-changes-discard-cancel';
    const confirm = button(
      '确认放弃',
      () => {
        close();
        return options.perform(() => controller.discardDraft());
      },
      false,
      { tone: 'danger', icon: 'undo-2' }
    );
    confirm.dataset['testid'] = 'my-changes-discard-confirm';
    box.append(modalActions(cancel, confirm));
    dialog.addEventListener('cancel', () => opener?.focus());
    dialog.showModal();
  };

  // —— 历史页签 ——
  /** 历史页签（`my-changes-history.ts`）：当前分支的版本在左栏，选中版本的详情或对比在右栏；末尾是最近活动。 */
  const renderHistory = (state: SyncWorkbenchState) => {
    const tab = historyTab(state);
    if (!compact()) tab.state.selected ??= firstVersion(tab);
    const panel = tabPanel(id, 'history', 'flex min-w-0 flex-col');
    panel.append(historyList(tab));
    fillSidebar(panel, false);
    fillMain('版本详情', historyDetail(tab));
  };
  const historyTab = (state: SyncWorkbenchState): HistoryTab => ({
    source: controller,
    state: view.history,
    sync: state,
    incoming: view.incoming,
    incomingRead: view.incomingRead,
    id,
    perform: options.perform,
    redraw: render,
    select: selectVersion,
    moreIncoming: () => void moreIncoming(),
    openChangeRequest: prId =>
      options.openChangeRequest ?
        options.openChangeRequest(prId)
      : options.navigate(changeRequestPath(prId, 'commits')),
    unpushed: () => workbench.state.pushable,
    tail: [activityView(workbench.activity())]
  });
  const selectVersion = (versionId: string, open: boolean) => {
    view.history.selected = versionId;
    view.history.compared = null;
    if (open && compact()) view.detailOpen = true;
    render();
    focusSelection(`version:${versionId}`);
  };

  // —— 推送框 ——
  const renderFooter = (state: SyncWorkbenchState) => {
    const data = view.changes;
    // 只剩上次没传完的版本：说明已随版本固定（ADMIN-US-229）
    const locked = !!data && data.captured.entryCount === 0 && data.unfinished.length > 0;
    messageLabel.textContent = tx('推送说明');
    message.setAttribute('aria-label', tx('推送说明'));
    message.placeholder = tx('推送说明');
    message.readOnly = locked || !state.pushable;
    avatarSlot.replaceChildren(avatarOf(controller.user?.email ?? ''));
    const parts: HTMLElement[] = [];
    if (locked) parts.push(element('p', '说明已随上次存成的版本固定', 'text-xs text-base-content/70'));
    parts.push(actionRow(state));
    const branch = state.branch;
    if (state.action === 'push' && branch && branch.state !== 'trunk') parts.push(destination(branch));
    if (options.mainActions) parts.push(mainActions);
    footerTail.replaceChildren(...parts);
  };
  /**
   * 推送框的主按钮（照 GitHub Desktop 的「Commit to main」写作「推送到 〈分支〉」，占满一行）：与顶栏同步按钮同一个判定，有待拉取的版本时先拉取，
   * 其余是推送；都没有时是停用的推送。
   */
  const actionRow = (state: SyncWorkbenchState): HTMLElement => {
    const pull = state.action === 'pull';
    const branch = state.branch;
    const named = !!branch && branch.state !== 'trunk';
    const row = guardedRow(
      {
        text:
          pull ? '拉取'
          : named ? tx('推送到 {v0}', { v0: branch.name })
          : '推送',
        testid: 'my-changes-action',
        icon: pull ? 'cloud-download' : 'cloud-upload',
        reasonId: `${id}-action-reason`,
        primary: true,
        literal: !pull && named
      },
      () =>
        workbench.state.action === 'pull' ? workbench.state.pullDisabledReason : workbench.state.pushDisabledReason,
      () => void act()
    );
    const node = row.querySelector<HTMLElement>('[data-testid="my-changes-action"]')!;
    node.classList.add('w-full', 'justify-center');
    node.dataset['action'] = pull ? 'pull' : 'push';
    node.setAttribute(
      'aria-label',
      syncActionName({ action: pull ? 'pull' : 'push', pushable: state.pushable, pullable: state.pullable })
    );
    if (state.pullable) node.append(countBadge('↓', state.pullable, 'my-changes-pullable-count'));
    if (state.pushable) node.append(countBadge('↑', state.pushable, 'my-changes-pushable-count'));
    if (state.running) {
      node.setAttribute('aria-busy', 'true');
      node.append(element('span', '', 'loading loading-spinner loading-xs'));
    }
    return row;
  };
  /** 点推送框的按钮：拉取走内核的拉取；推送用说明框与渲染清单时的捕获位，清单已变时重读并提示再点一次。 */
  const act = async () => {
    const state = workbench.state;
    if (state.action === 'pull') {
      if (!state.pullDisabledReason) await state.pull();
      return;
    }
    const data = view.changes;
    if (state.pushDisabledReason || !data) return;
    const outcome = await workbench.pushWith({ message: message.value, captured: data.captured });
    if (disposed || outcome === 'blocked') return;
    view.stale = outcome === 'stale';
    if (outcome === 'done') edited = false;
    if (view.stale) await reloadChanges();
    render();
  };

  // —— 读取 ——
  const applyChanges = (data: PendingChanges | null) => {
    view.changes = data;
    if (view.selectedRow && !data?.rows.some(row => row.key === view.selectedRow)) {
      view.selectedRow = null;
      if (view.tab === 'changes') view.detailOpen = false;
    }
    summary = data?.rows.length ? pushSummary(data.rows) : '';
    if (!edited) message.value = summary;
  };
  const reloadChanges = serialReader(async () => {
    try {
      const data = await readPendingChanges(controller);
      if (!disposed) applyChanges(data);
    } catch (error) {
      if (!disposed) await controller.failure(error);
    }
    view.changesRead = true;
    render();
  });
  const reloadIncoming = serialReader(async () => {
    try {
      const data = await readIncoming(controller);
      if (disposed) return;
      view.incoming = data;
    } catch (error) {
      if (!disposed) await controller.failure(error);
    }
    view.incomingRead = true;
    render();
  });
  const moreIncoming = async () => {
    const data = view.incoming;
    if (!data || !controller.online) return;
    try {
      const groups = await Promise.all(
        data.groups.map(group => (group.before === null ? group : readIncomingMore(controller, group)))
      );
      if (!disposed) view.incoming = { groups };
    } catch (error) {
      if (!disposed) await controller.failure(error);
    }
    render();
  };
  /** 清单的依据：分支、工作树条目数、未上传的版本、↑N 与轮次；变了才重读。 */
  const changesKey = () => {
    const task = controller.task;
    const state = workbench.state;
    return JSON.stringify([
      task?.context.taskId,
      task?.branchId,
      task?.saved,
      task?.unpushed,
      task?.localHead,
      task?.remoteHead,
      state.pushable,
      state.round
    ]);
  };
  /** 待拉取的依据：↓N、上次检查时间、轮次、云端与本机的头、联网；变了才重读（离线时只取上一次的结果）。 */
  const incomingKey = () => {
    const task = controller.task;
    const state = workbench.state;
    const remote = task && controller.snapshot?.tasks.find(item => item.id === task.context.taskId)?.head;
    return JSON.stringify([
      state.pullable,
      state.checkedAt,
      state.round,
      controller.snapshot?.head,
      controller.localMainHead(),
      controller.online,
      task?.remoteHead,
      remote
    ]);
  };
  let readChanges = '';
  let readIncomingKey = '';
  let watched: unknown;
  let unwatch: (() => void) | undefined;
  /** 本机写入（实体页保存、撤销）时重读清单：条数不变的修改也要换上新的改前→改后。 */
  const watchWrites = () => {
    const database = controller.teamDatabase();
    if (database === watched) return;
    unwatch?.();
    watched = database;
    unwatch = database?.onWrite(() => void reloadChanges());
  };
  const follow = () => {
    if (disposed) return;
    watchWrites();
    const changes = changesKey();
    if (changes !== readChanges) {
      readChanges = changes;
      void reloadChanges();
    }
    const incoming = incomingKey();
    if (incoming !== readIncomingKey) {
      readIncomingKey = incoming;
      void reloadIncoming();
    }
    render();
  };
  const followMobile = () => {
    if (!compact()) view.detailOpen = false;
    render();
  };
  /** 浏览器前进后退或站内跳转换了查询参数：跟着换页签与历史页签里选中的版本。 */
  const followAddress = (search: string) => {
    const tab = myChangesTabOf(search);
    const version = myChangesVersionOf(search);
    const moved = version !== null && version !== view.history.selected;
    // 地址指向的版本换了（即使它恰好就是选中的那个）：标记跟着换，并再滚动过去一次
    const relocated = version !== null && version !== view.history.located;
    if (tab === view.tab && !moved && !relocated) return;
    view.tab = tab;
    if (moved) {
      view.history.selected = version;
      view.history.compared = null;
    }
    if (relocated) view.history.located = version;
    view.detailOpen = moved && compact();
    render();
  };

  // 地址的来源：给了路由桥时跟它（它也转达浏览器的前进后退），只跟本页的位置——离开本页之后、卸载之前它还会通知一次；没给时跟 popstate
  const address = options.address;
  const followRoute = () => {
    const now = address?.current();
    if (now?.section === 'my-changes') followAddress(now.search);
  };
  const followHistory = () => followAddress(window.location.search);
  const unsubscribeAddress = address?.subscribe(followRoute);
  if (!address) window.addEventListener('popstate', followHistory);

  const unsubscribe = workbench.subscribe(follow);
  const unsubscribeMobile = options.mobile?.subscribe(followMobile);
  const unsubscribeLanguage = options.subscribeLanguage?.(render);
  controller.addEventListener('change', follow);
  follow();
  return () => {
    disposed = true;
    unsubscribe();
    unsubscribeMobile?.();
    unsubscribeLanguage?.();
    controller.removeEventListener('change', follow);
    unsubscribeAddress?.();
    window.removeEventListener('popstate', followHistory);
    unwatch?.();
    unmountMainActions?.();
    host.replaceChildren();
  };
}

/** 左栏宽度的范围与本机记忆的键（照 GitHub Desktop 的侧栏拖宽；只是本机的偏好，读写失败时用默认宽度）。 */
const asideWidths = { min: 240, max: 560, initial: 320, step: 16 } as const;
const asideKey = 'rxdb-admin.my-changes.aside';

function storedAsideWidth(): number {
  try {
    const value = Number(window.localStorage.getItem(asideKey));
    return Number.isFinite(value) && value > 0 ? clampAside(value) : asideWidths.initial;
  } catch {
    return asideWidths.initial;
  }
}

function clampAside(width: number): number {
  return Math.min(asideWidths.max, Math.max(asideWidths.min, Math.round(width)));
}

/**
 * 左栏右边缘的拖宽手柄（`my-changes-resizer`，`role="separator"`）：拖动或用左右方向键、Home / End 调整左栏宽度，记在本机，下次打开照旧。
 *
 * @param columns - 两栏的容器（宽度写在它的 `--my-changes-aside` 上）
 * @returns 手柄（常驻元素，重绘不换掉）
 */
function asideResizer(columns: HTMLElement): HTMLElement {
  const handle = element(
    'div',
    '',
    'absolute inset-y-0 -end-1 z-10 w-2 cursor-col-resize touch-none outline-none hover:bg-primary/30 focus-visible:bg-primary/40'
  );
  handle.dataset['testid'] = 'my-changes-resizer';
  handle.dataset['focusKey'] = 'resizer';
  handle.tabIndex = 0;
  handle.setAttribute('role', 'separator');
  handle.setAttribute('aria-orientation', 'vertical');
  handle.setAttribute('aria-label', tx('调整左栏宽度'));
  handle.setAttribute('aria-valuemin', String(asideWidths.min));
  handle.setAttribute('aria-valuemax', String(asideWidths.max));
  const current = () => clampAside(Number.parseFloat(columns.style.getPropertyValue('--my-changes-aside')) || 0);
  const apply = (width: number, remember: boolean) => {
    const next = clampAside(width);
    columns.style.setProperty('--my-changes-aside', `${next}px`);
    handle.setAttribute('aria-valuenow', String(next));
    if (!remember) return;
    try {
      window.localStorage.setItem(asideKey, String(next));
    } catch {
      // 本机记不住时只是下次回到默认宽度
    }
  };
  apply(current(), false);
  handle.addEventListener('pointerdown', event => {
    event.preventDefault();
    const start = event.clientX;
    const from = current();
    handle.setPointerCapture?.(event.pointerId);
    const move = (next: PointerEvent) => apply(from + next.clientX - start, false);
    const up = () => {
      handle.removeEventListener('pointermove', move);
      apply(current(), true);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up, { once: true });
    handle.addEventListener('pointercancel', up, { once: true });
  });
  handle.addEventListener('keydown', event => {
    const keys: Readonly<Record<string, number>> = {
      ArrowLeft: current() - asideWidths.step,
      ArrowRight: current() + asideWidths.step,
      Home: asideWidths.min,
      End: asideWidths.max
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    apply(keys[event.key], true);
  });
  return handle;
}

/**
 * 页头（照 GitHub Desktop 的工具栏）：左边「当前分支」与分支名及其状态（与分支芯片同一个状态），右边上次检查时间，离线时写明离线。
 * 页面标题「我的修改」只给读屏（外壳的页签与面包屑已经写明）。
 */
function headerView(state: SyncWorkbenchState): HTMLElement {
  const node = element('header', '', 'flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 bg-base-200/70 px-4 py-2');
  node.dataset['testid'] = 'my-changes-header';
  node.append(element('h2', '我的修改', 'sr-only'));
  const branch = state.branch;
  const current = element('div', '', 'flex min-w-0 items-center gap-2');
  current.append(icon('git-branch', 'size-4 text-base-content/70'));
  const copy = element('div', '', 'flex min-w-0 flex-col leading-tight');
  copy.append(element('span', '当前分支', 'text-[11px] text-base-content/60'));
  const name = element('span', '', 'flex min-w-0 items-center gap-2');
  if (branch) name.append(branchName(branch));
  if (branch && branch.state !== 'trunk') name.append(badge(branchStates[branch.state], 'ghost'));
  copy.append(name);
  current.append(copy);
  node.append(current);
  const right = element('div', '', 'ms-auto flex min-w-0 items-center gap-2');
  if (state.checkedAt !== null)
    right.append(icon('refresh-cw', 'size-3.5 text-base-content/60'), checkedLine(state, 'my-changes-checked-at'));
  if (!state.online) {
    const offline = element('span', '离线', 'badge badge-warning badge-sm');
    offline.dataset['testid'] = 'my-changes-offline';
    right.append(offline);
  }
  node.append(right);
  return node;
}

/** 推送框左上角的头像：当前账号邮箱的首字母。 */
function avatarOf(email: string): HTMLElement {
  const node = element(
    'span',
    email.slice(0, 1).toUpperCase(),
    'inline-grid size-6 place-items-center rounded-full bg-primary text-xs font-bold text-primary-content',
    true
  );
  node.setAttribute('aria-hidden', 'true');
  return node;
}

/** 页头里的分支名：主干位置写「主干」，其余是分支名（用户内容）；带芯片同一个状态。 */
function branchName(branch: SyncBranch): HTMLElement {
  const node =
    branch.state === 'trunk' ?
      element('span', '主干', 'text-sm font-semibold')
    : userElement('span', branch.name, 'min-w-0 truncate text-sm font-semibold');
  node.dataset['testid'] = 'my-changes-branch';
  node.dataset['branchState'] = branch.state;
  return node;
}

/** 上次检查时间（↓N 最近一次从服务端取得的时间），悬停给出完整时刻；还没检查过时写明。 */
function checkedLine(state: SyncWorkbenchState, testid: string): HTMLElement {
  if (state.checkedAt === null) return element('p', '还没有检查过更新', 'text-xs text-base-content/70');
  const node = element(
    'p',
    tx('上次检查：{v0}', { v0: relativeTime(state.checkedAt) }),
    'text-xs text-base-content/70',
    true
  );
  node.dataset['testid'] = testid;
  node.dataset['checkedAt'] = new Date(state.checkedAt).toISOString();
  node.title = dateTime(state.checkedAt);
  return node;
}

/** 条目上某个动作（按标识取，确认框里确认之后执行它）。 */
function attentionAction(item: AttentionItem, id: string): AttentionAction {
  const action = item.actions.find(value => value.id === id);
  if (!action) throw new Error(`attention action ${id} is not on item ${item.id}`);
  return action;
}

/** 最近一个动作的结果：成败与说法，`role="status"`，可聚焦以便读屏读出。 */
function attentionResult(outcome: SyncAttentionOutcome): HTMLElement {
  const node = element(
    'p',
    outcome.message,
    `rounded-box px-3 py-2 text-sm ${outcome.kind === 'success' ? 'bg-success/10' : 'bg-error/10'}`,
    true
  );
  node.dataset['testid'] = 'attention-result';
  node.dataset['kind'] = outcome.kind;
  node.setAttribute('role', 'status');
  node.tabIndex = -1;
  return node;
}

/** 推送框写明推送到哪条分支、谁能看到。 */
function destination(branch: SyncBranch): HTMLElement {
  const node = element('p', '', 'text-xs text-base-content/70');
  node.dataset['testid'] = 'my-changes-destination';
  node.append(
    withUserContent('推送到分支「{v0}」，工作台里有查看权的成员都能看到；主干不变', { v0: branch.name }, 'v0')
  );
  return node;
}

/** 最近活动：本机最近 20 轮，最新的在前，只读；在历史页签列表的末尾。 */
function activityView(entries: readonly SyncActivity[]): HTMLElement {
  const node = element('section', '', 'flex min-w-0 flex-col gap-2 px-3 py-3');
  node.dataset['testid'] = 'my-changes-activity';
  node.append(element('h3', '最近活动', 'text-xs font-semibold'));
  if (!entries.length) {
    node.append(element('p', '还没有推送、拉取或检查更新的记录', 'text-xs text-base-content/70'));
    return node;
  }
  const list = element('ol', '', 'flex flex-col gap-1');
  list.append(...entries.map(activityRow));
  node.append(list);
  return node;
}

/** 一轮：日期与时间、方向、数量与单位（推送按记录条数、拉取与检查按版本个数）、所在分支与结果；失败写明原因。 */
function activityRow(entry: SyncActivity): HTMLElement {
  const item = element(
    'li',
    '',
    'flex min-w-0 flex-col gap-0.5 rounded-field border border-base-300 px-2 py-1.5 text-xs'
  );
  item.dataset['testid'] = 'my-changes-activity-row';
  item.dataset['command'] = entry.command;
  item.dataset['kind'] = entry.kind;
  const line = element('p', '', 'flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1');
  const time = document.createElement('time');
  time.dateTime = new Date(entry.at).toISOString();
  time.textContent = dateTime(entry.at);
  line.append(time, element('span', directions[entry.command], 'font-medium'));
  if (entry.count !== null) line.append(element('span', countText(entry.command, entry.count), '', true));
  line.append(
    entry.branch ? withUserContent('分支：{v0}', { v0: entry.branch }, 'v0') : element('span', '主干'),
    badge(entry.kind === 'success' ? '成功' : '失败', entry.kind === 'success' ? 'success' : 'error')
  );
  item.append(line);
  if (entry.kind === 'failure') item.append(element('p', entry.message, 'break-words text-error', true));
  return item;
}

function countText(command: SyncActivity['command'], count: number): string {
  return command === 'push' ? tx('{v0} 条记录', { v0: count }) : tx('{v0} 个版本', { v0: count });
}

/** 一个上次未完成上传的版本：说明、存成时间与所含记录数。 */
function unfinishedItem(version: UnfinishedVersion): HTMLElement {
  const item = element('li', '', 'flex min-w-0 flex-col');
  item.dataset['versionId'] = version.id;
  item.append(
    userElement('span', version.message, 'break-words font-medium'),
    element(
      'span',
      tx('存成于 {v0} · {v1} 条记录', { v0: dateTime(version.createdAt), v1: version.records }),
      'text-base-content/70',
      true
    )
  );
  return item;
}

/** 丢掉全部未推送修改的确认框的两种说法：分叉条目的「放弃本机修改并跟上」与权限变化条目的「放弃修改」。 */
interface DiscardVariant {
  readonly action: 'discard-follow' | 'discard';
  readonly title: string;
  readonly description: string;
  readonly confirm: string;
}

const discardVariants: Readonly<Record<DiscardVariant['action'], DiscardVariant>> = {
  'discard-follow': {
    action: 'discard-follow',
    title: '放弃本机修改并跟上',
    description:
      '这条分支在此设备上的修改与没推送的版本都会丢掉，分支跟上云端；云端这条分支上的版本保留。放弃后不能恢复，不会向云端发送任何修改。',
    confirm: '放弃并跟上'
  },
  discard: {
    action: 'discard',
    title: '放弃修改',
    description:
      '这条分支在此设备上的修改与没推送的版本都会丢掉，回到云端已确认的版本；放弃后不能恢复，你的角色不变。其他分支上的修改不受影响。',
    confirm: '确认放弃'
  }
};

/** 已合并分支上的「放弃修改」的确认框（ADMIN-US-235 AC#4）。 */
const mergedDiscard: DiscardVariant = {
  action: 'discard',
  title: '放弃修改',
  description:
    '这条分支已合并，它在此设备上的这些修改都会丢掉，不再计入未推送；放弃后不能恢复，主干与合并的结果不变，你回到「主干」。',
  confirm: '确认放弃'
};

function discardItem(
  row: PendingRow,
  schema: SchemaManifest | undefined,
  inUnfinished: boolean,
  context: readonly PendingRow[]
): HTMLElement {
  const item = element('li');
  item.dataset['testid'] = 'my-changes-discard-row';
  item.dataset['recordId'] = row.recordId;
  item.append(userElement('span', recordName(row, schema, context), 'font-medium'));
  if (inUnfinished)
    item.append(element('span', '（在上次未完成上传的版本里另有修改，放弃后仍计入待推送）', 'text-base-content/70'));
  return item;
}

/** 清单的提示：点推送时清单已变（期间别处保存过），已按最新的修改重读。 */
function staleNotice(): HTMLElement {
  const node = element(
    'p',
    '清单在你核对之后有变化，已换成最新的修改；核对后再点一次推送',
    'alert alert-warning alert-soft text-base-content text-sm'
  );
  node.dataset['testid'] = 'my-changes-stale';
  node.setAttribute('role', 'status');
  return node;
}

/** 字段的改前→改后；系统字段不算改动。 */
function fieldChanges(row: PendingRow, schema: SchemaManifest | undefined): HTMLElement {
  if (row.operation === 'insert-delete') return note('推送后云端不留这条记录');
  const system = schema ? systemFieldOf(schema) : () => false;
  const fields = row.fields.filter(name => !system(row.entity, name));
  if (row.unchanged || !fields.length) return note('没有字段差异');
  const frame = element('div', '', 'overflow-x-auto rounded-box border border-base-300');
  const table = element('table', '', 'table table-sm');
  const head = element('thead');
  const labels = element('tr');
  for (const label of ['字段', '改前', '改后']) labels.append(element('th', label));
  head.append(labels);
  const body = element('tbody');
  for (const field of fields) body.append(fieldRow(row, field, schema));
  table.append(head, body);
  frame.append(table);
  return frame;
}

function fieldRow(row: PendingRow, field: string, schema: SchemaManifest | undefined): HTMLElement {
  const tr = element('tr');
  tr.dataset['testid'] = 'my-changes-field';
  tr.dataset['field'] = field;
  tr.append(
    element('td', tx(schema ? fieldText(schema, row.entity, field) : field), 'font-medium'),
    userElement('td', shown(schema, row.entity, field, row.before?.[field]), 'break-all bg-error/10'),
    userElement('td', shown(schema, row.entity, field, row.after?.[field]), 'break-all bg-success/10')
  );
  return tr;
}

function note(text: string): HTMLElement {
  return element('p', text, 'rounded-box bg-base-200 px-4 py-3 text-sm text-base-content/70');
}

/** 取值在详情里的写法：空值「—」，其余同导出（`pending-text.ts`）。 */
function shown(schema: SchemaManifest | undefined, entity: string, field: string, value: unknown): string {
  return shownValue(schema, entity, field, value, '—');
}

/** 记录所在实体页的地址，带只筛出这一条记录的 `filter`（实体列表的 `initialFilter`，用户可以清除）。 */
function recordPath(row: PendingRow): string {
  const namespace = row.key.slice(0, row.key.indexOf(':'));
  return `${workbenchPath(`entities/${namespace}/${row.entity}`)}${recordListSearch([row.recordId])}`;
}

/** 按实体分组，保持清单的顺序。 */
function groupByEntity(rows: readonly PendingRow[]): Map<string, PendingRow[]> {
  const groups = new Map<string, PendingRow[]>();
  for (const row of rows) groups.set(row.entity, [...(groups.get(row.entity) ?? []), row]);
  return groups;
}

/** 列表框里的一组：组名经 `aria-labelledby` 读出。 */
function optionGroup(id: string, heading: string, key: string, options: readonly HTMLElement[]): HTMLElement {
  const group = element('div', '', 'flex min-w-0 flex-col');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-labelledby', id);
  group.dataset['group'] = key;
  const label = element(
    'div',
    heading,
    'border-b border-base-300 bg-base-200/40 px-3 py-1 text-[11px] font-semibold text-base-content/60',
    true
  );
  label.id = id;
  label.setAttribute('role', 'presentation');
  group.append(label, ...options);
  return group;
}

/**
 * 列表框里的一行（照 GitHub Desktop 的文件行：整行、行间细线，选中的左边一道主色竖线、底色提亮）：选中的带 `aria-selected="true"`；焦点键让
 * 重绘后焦点回到同一行。
 */
function option(focusKey: string, selected: boolean): HTMLElement {
  const node = element(
    'div',
    '',
    'flex min-h-8 min-w-0 cursor-pointer items-center gap-2 border-b border-l-2 border-base-300 border-l-transparent px-3 py-1.5 text-sm hover:bg-base-200/70 aria-selected:border-l-primary aria-selected:bg-primary/10 aria-selected:font-medium'
  );
  node.setAttribute('role', 'option');
  node.setAttribute('aria-selected', String(selected));
  node.dataset['focusKey'] = focusKey;
  node.tabIndex = -1;
  return node;
}

/** 列表框只有一行在 Tab 序列里：选中的那一行，没有选中时是第一行。 */
function rove(list: HTMLElement): void {
  const options = [...list.querySelectorAll<HTMLElement>('[role="option"]')];
  const current = options.find(node => node.getAttribute('aria-selected') === 'true') ?? options[0];
  for (const node of options) node.tabIndex = node === current ? 0 : -1;
}

/** 列表框的键盘：上下方向键与 Home / End 移到另一行并选中，回车或空格打开这一行（窄屏进入详情）。 */
function listboxKeys(list: HTMLElement, choose: (option: HTMLElement, open: boolean) => void): void {
  list.addEventListener('keydown', event => {
    const options = [...list.querySelectorAll<HTMLElement>('[role="option"]')];
    const index = options.indexOf(event.target as HTMLElement);
    if (index < 0) return;
    const open = event.key === 'Enter' || event.key === ' ';
    const next = open ? index : movedIndex(event.key, index, options.length);
    if (next < 0) return;
    event.preventDefault();
    choose(options[next], open);
  });
}

function movedIndex(key: string, index: number, count: number): number {
  if (key === 'ArrowDown') return Math.min(index + 1, count - 1);
  if (key === 'ArrowUp') return Math.max(index - 1, 0);
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return -1;
}

/** 「继续载入」：`data-list` 写明是哪份清单。 */
function loadMore(list: 'pending' | 'incoming', run: () => void): HTMLElement {
  const node = button('继续载入', run, false, { tone: 'ghost', size: 'xs' });
  node.dataset['testid'] = 'my-changes-load-more';
  node.dataset['list'] = list;
  node.dataset['focusKey'] = `more:${list}`;
  node.classList.add('self-start');
  return node;
}

/** 带停用原因的按钮的样子。 */
interface GuardedButton {
  readonly text: string;
  readonly testid: string;
  readonly icon: IconName;
  /** 原因文本的元素标识（`aria-describedby` 指向它） */
  readonly reasonId: string;
  readonly primary?: boolean;
  /** 文字已翻译（含用户内容，如分支名），原样显示 */
  readonly literal?: boolean;
}

/**
 * 不可用时保留焦点的按钮：`aria-disabled` 加 `aria-describedby` 读出原因与下一步（原因表同顶栏），点击时再按当前原因判一次，被拦下
 * 不调用动作。
 */
function guardedRow(spec: GuardedButton, reason: () => SyncDisabledReason | null, run: () => void): HTMLElement {
  const row = element('div', '', 'flex flex-wrap items-center gap-2');
  const node = element('button', '', `btn btn-sm gap-1.5 font-medium ${spec.primary ? 'btn-primary' : ''}`);
  node.type = 'button';
  node.dataset['testid'] = spec.testid;
  node.dataset['focusKey'] = spec.testid;
  node.append(icon(spec.icon, 'size-4'), document.createTextNode(spec.literal ? spec.text : tx(spec.text)));
  node.addEventListener('click', () => {
    if (!reason()) run();
  });
  row.append(node);
  const current = reason();
  if (!current) return row;
  const text = reasonText(current);
  node.setAttribute('aria-disabled', 'true');
  // 页面内保留并停用的入口带原因码（ADMIN-US-242 的 testid 契约）
  node.dataset['disabledReason'] = current.code;
  node.setAttribute('aria-describedby', spec.reasonId);
  node.classList.add('btn-disabled', 'pointer-events-auto');
  node.title = text;
  const described = element('span', text, 'sr-only', true);
  described.id = spec.reasonId;
  described.dataset['testid'] = `${spec.testid}-reason`;
  described.dataset['code'] = current.code;
  row.append(described);
  return row;
}

/** 原因与下一步连成一句（同顶栏）。 */
function reasonText(reason: SyncDisabledReason): string {
  return tx('{v0}。{v1}', { v0: reason.reason, v1: reason.next });
}

/** 计数徽标：方向箭头只作视觉提示（可访问名称里已有带单位的说法）。 */
function countBadge(arrow: string, value: number, testid: string): HTMLElement {
  const node = element('span', '', 'badge badge-sm gap-0.5');
  node.append(element('span', arrow, '', true));
  const count = element('span', String(value), '', true);
  count.dataset['testid'] = testid;
  node.append(count);
  node.setAttribute('aria-hidden', 'true');
  return node;
}

/** 重绘前有焦点的元素的焦点键。 */
function focusKeyIn(root: HTMLElement): string | undefined {
  const active = root.ownerDocument.activeElement;
  return active instanceof HTMLElement && root.contains(active) ? active.dataset['focusKey'] : undefined;
}

/** 把焦点还给同一焦点键的新元素（键盘操作不因重绘丢焦点）。 */
function refocus(root: HTMLElement, key: string | undefined): void {
  if (!key) return;
  [...root.querySelectorAll<HTMLElement>('[data-focus-key]')].find(node => node.dataset['focusKey'] === key)?.focus();
}

/** 串行重读：同一时刻只有一个读取在进行，期间再要求重读的，结束后再读一次。 */
function serialReader(read: () => Promise<void>): () => Promise<void> {
  let running: Promise<void> | null = null;
  let again = false;
  const run = async (): Promise<void> => {
    if (running) {
      again = true;
      return running;
    }
    running = read().finally(() => {
      running = null;
    });
    await running;
    if (!again) return;
    again = false;
    await run();
  };
  return run;
}
