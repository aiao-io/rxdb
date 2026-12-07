/**
 * 「我的修改」页的「历史」页签（照 GitHub Desktop 的 History，2026-12-08 起取代单独的历史页）：左栏是当前分支的版本列表，右栏是选中版本的详情。
 *
 * @remarks
 * 只看当前分支：最上面是待拉取的版本（主干与本分支在云端多出来的，标明尚未拉取，组上有拉取入口）；接着是本分支此设备上已有的版本（从本机
 * 记下的云端头往下）；再往下是此设备上的主干版本（从本机主干头往下，可以加载更早的版本），停在「主干」位置时只有这一组。分支仅在此设备时
 * 本分支一组写明推送后才有云端版本。别的分支的版本在分支页查看（ADMIN-US-253、ADMIN-US-254 的「查看改动」），不再按位置切换。
 *
 * 每行一个版本：说明（主干上的写作「合并：〈变更请求标题〉」）、人物（合并人或作者）与时间，待拉取的行另标「尚未拉取」。点一行（或方向键移到它）
 * 右栏显示详情：版本头（说明、人物、时间、版本标识与复制、来自哪条分支、改了几条记录，以及查看变更请求、恢复到此版本、查看完整数据的入口），
 * 下面左边是这个版本改动的记录、右边是选中记录的字段改前与改后。同一组（本分支或主干）里勾两个版本可以对比净差异，结果显示在右栏。
 * 恢复只对此设备已有的主干旧版本可用（ADMIN-US-258 AC#4～AC#6、AC#9、AC#10），确认框写明后果；离线时已读到的内容照常可读，需要联网的入口
 * 保留、写明原因。
 */
import type { VersionDiff } from '../derive.js';
import type { CommitContent, CommitSummary } from '../model.js';
import { commitChangesRecords, type BranchCommitChanges, type BranchRecordDetail } from './branch-changes.js';
import type { HistoryBranch } from './commit-history.js';
import type { CollaborationController } from './controller.js';
import { diffTable } from './diff-table.js';
import {
  alert,
  badge,
  button,
  element,
  loading,
  modal,
  modalActions,
  userElement,
  type ButtonOptions,
  type Perform
} from './elements.js';
import { readableError } from './error-text.js';
import { dateTime, relativeTime, shortId, versionLabel, versionTitle, type VersionLabel } from './format.js';
import { icon, type IconName } from './icons.js';
import type { IncomingGroup, IncomingVersion, IncomingVersions } from './my-changes-data.js';
import { readOnlyRecords } from './records-view.js';
import { focusOpenForm } from './space-leave.js';
import type { SyncWorkbenchState } from './sync-workbench.js';
import { tx } from './translate.js';

/** 历史页签用到的控制器成员。 */
export type MyChangesHistorySource = Pick<
  CollaborationController,
  | 'task'
  | 'snapshot'
  | 'user'
  | 'online'
  | 'commitHistory'
  | 'versionFacts'
  | 'localMainHead'
  | 'commitContent'
  | 'loadedCommitContent'
  | 'schema'
  | 'feature'
  | 'compareVersions'
  | 'loadEarlierCommits'
  | 'changeRequestOf'
  | 'restoreVersion'
>;

/** 列表里的组：待拉取的主干、待拉取的本分支、本分支、主干。 */
export type HistoryGroupKind = 'incoming-main' | 'incoming-branch' | 'branch' | 'main';

/** 一次对比：较早与较晚的版本，以及净差异或失败的原因。 */
interface Compared {
  readonly older: CommitSummary;
  readonly newer: CommitSummary;
  readonly diff?: VersionDiff;
  readonly error?: string;
}

/** 历史页签在页面重绘之间保留的状态（随页面挂载新建）。 */
export interface HistoryTabState {
  /** 选中的版本（左列表高亮、右栏详情）；地址里的 `version` 在挂载与地址变化时写进来 */
  selected: string | null;
  /** 勾选用于对比的版本，按勾选顺序，至多两个；都在 {@link HistoryTabState.checkedGroup} 这一组里 */
  checked: string[];
  checkedGroup: 'branch' | 'main' | null;
  /** 对比结果：有时右栏显示它 */
  compared: Compared | null;
  /** 详情里选中的记录，及它属于哪个版本 */
  record: { readonly version: string; readonly id: string } | null;
  /** 详情里正在看这个版本的完整数据（代替记录的改动） */
  fullData: string | null;
  /** 第一次在线读到历史的时刻：离线时写明读取时间 */
  readAt: number | null;
  /** 地址里 `version` 指向的版本（「在历史里查看」）：每次重绘都标出那一行；点别的行只换选中，不改它 */
  located: string | null;
  /** 已经滚动过去的地址版本：滚动只做一次 */
  scrolled: string | null;
}

/**
 * 新的页签状态。
 *
 * @param selected - 地址里 `version` 指向的版本：一开始就选中并标出它
 * @returns 页签状态
 */
export function historyTabState(selected: string | null = null): HistoryTabState {
  return {
    selected,
    checked: [],
    checkedGroup: null,
    compared: null,
    record: null,
    fullData: null,
    readAt: null,
    located: selected,
    scrolled: null
  };
}

/** 渲染历史页签要的东西（页面每次重绘传入）。 */
export interface HistoryTab {
  readonly source: MyChangesHistorySource;
  readonly state: HistoryTabState;
  /** 同步工作台内核的快照：联网、↓N、上次检查与拉取 */
  readonly sync: SyncWorkbenchState;
  /** 待拉取的版本与是否读过 */
  readonly incoming: IncomingVersions | null;
  readonly incomingRead: boolean;
  /** 页面的标识前缀（读屏关联用） */
  readonly id: string;
  readonly perform: Perform;
  /** 页面重绘 */
  readonly redraw: () => void;
  /** 选中一个版本；`open` 为真时窄屏进入详情 */
  readonly select: (versionId: string, open: boolean) => void;
  /** 待拉取一组「继续载入」 */
  readonly moreIncoming: () => void;
  /** 打开一条变更请求 */
  readonly openChangeRequest: (prId: string) => void;
  /** 当前分支此刻的 ↑N（恢复时记进新分支的本机记录） */
  readonly unpushed: () => number;
  /** 列表末尾的附加内容（最近活动） */
  readonly tail: readonly HTMLElement[];
}

/** 列表里的一个版本：所在的组、说明与人物、时间、是否已拉取到此设备。 */
interface Entry {
  readonly id: string;
  readonly group: HistoryGroupKind;
  readonly label: VersionLabel;
  readonly createdAt: string | number;
  readonly candidateId?: string;
  readonly pulled: boolean;
}

/** 一组读到的版本：版本、是否还有更早的、它在控制器里的历史位置（对比与加载更早用）。 */
interface GroupData {
  readonly kind: 'branch' | 'main';
  readonly entries: readonly Entry[];
  readonly hasEarlier: boolean;
  readonly position: HistoryBranch;
  /** 还没读到（在线时读取中，离线时没读过） */
  readonly pending: boolean;
  /** 读到了但起点不在已读到的这一页里：要加载更早的版本 */
  readonly unreached: boolean;
}

/** 组标题。 */
const groupTitles: Readonly<Record<HistoryGroupKind, string>> = {
  'incoming-main': '主干',
  'incoming-branch': '当前分支',
  branch: '本分支',
  main: '主干'
};

// —— 列表 ——

/**
 * 左栏：待拉取、本分支与主干三组版本，加上对比栏与最近活动。
 *
 * @param tab - 页签的数据与回调
 * @returns 左栏内容
 */
export function historyList(tab: HistoryTab): HTMLElement {
  const node = element('div', '', 'flex min-w-0 flex-col');
  node.dataset['testid'] = 'history-page';
  const groups = readGroups(tab);
  const offline = offlineNote(tab, groups);
  if (offline) node.append(offline);
  if (groups.some(group => group.entries.length)) node.append(compareBar(tab));
  node.append(incomingSection(tab));
  const history = element('div', '', 'flex min-w-0 flex-col');
  history.dataset['testid'] = 'my-changes-history';
  for (const group of groups) history.append(groupSection(tab, group));
  node.append(history, ...tab.tail);
  rowKeys(node, tab);
  locate(tab, node);
  return node;
}

/** 本分支与主干两组：停在「主干」位置时只有主干一组；分支仅在此设备时本分支一组写明推送后才有云端版本。 */
function readGroups(tab: HistoryTab): GroupData[] {
  const { source } = tab;
  const task = source.task;
  const named = !!task && task.nameSource !== 'unnamed';
  const groups: GroupData[] = [];
  if (named) groups.push(branchGroup(source, task));
  groups.push(mainGroup(source, source.localMainHead()));
  if (source.online && groups.some(group => !group.pending)) tab.state.readAt ??= Date.now();
  return groups;
}

/** 本分支此设备上已有的版本：本机记下的云端头往下到起点。 */
function branchGroup(source: MyChangesHistorySource, task: NonNullable<MyChangesHistorySource['task']>): GroupData {
  const position: HistoryBranch = { taskId: task.context.taskId };
  const empty = { kind: 'branch' as const, entries: [], hasEarlier: false, position, unreached: false };
  if (!task.registered) return { ...empty, pending: false };
  const history = source.commitHistory(position);
  if (!history) return { ...empty, pending: true };
  const from = history.commits.findIndex(commit => commit.id === task.remoteHead);
  const commits = from < 0 ? [] : history.commits.slice(from);
  return {
    ...empty,
    entries: commits.map(commit => entryOf(source, commit, 'branch', true)),
    hasEarlier: history.hasEarlier,
    pending: false,
    unreached: from < 0 && history.hasEarlier
  };
}

/** 主干此设备上已有的版本：从本机主干头往下（拉取落地之后新的主干版本在这一组的顶部，ADMIN-US-258 AC#12）。 */
function mainGroup(source: MyChangesHistorySource, from: string | null): GroupData {
  const position: HistoryBranch = { branch: 'shared' };
  const empty = { kind: 'main' as const, entries: [], hasEarlier: false, position, unreached: false };
  const history = source.commitHistory(position);
  if (!history) return { ...empty, pending: true };
  const start = from === null ? -1 : history.commits.findIndex(commit => commit.id === from);
  const commits = start < 0 ? [] : history.commits.slice(start);
  return {
    ...empty,
    entries: commits.map(commit => entryOf(source, commit, 'main', true)),
    hasEarlier: history.hasEarlier,
    pending: false,
    unreached: start < 0 && history.hasEarlier
  };
}

function entryOf(
  source: Pick<MyChangesHistorySource, 'snapshot' | 'user'>,
  commit: CommitSummary,
  group: HistoryGroupKind,
  pulled: boolean
): Entry {
  return {
    id: commit.id,
    group,
    label: versionLabel(commit, source.snapshot?.members ?? [], source.user),
    createdAt: commit.createdAt,
    candidateId: commit.candidateId,
    pulled
  };
}

function incomingEntry(version: IncomingVersion, kind: IncomingGroup['kind']): Entry {
  return {
    id: version.id,
    group: kind === 'main' ? 'incoming-main' : 'incoming-branch',
    label: version.label,
    createdAt: version.createdAt,
    pulled: false
  };
}

/** 离线说明：读到过的内容照常可读并写明读取时间；一组都没读到过时写明历史需要联网读取。 */
function offlineNote(tab: HistoryTab, groups: readonly GroupData[]): HTMLElement | null {
  if (tab.source.online) return null;
  if (groups.every(group => group.pending)) {
    const node = note('历史需要联网读取：恢复联网后即可查看', 'history-unread');
    return node;
  }
  const readAt = tab.state.readAt;
  const text =
    readAt === null ?
      tx('当前离线：只显示本次已读到的内容')
    : tx('当前离线：显示的是 {v0} 读到的内容；没读过的改动、更早的版本与对比需要联网', { v0: dateTime(readAt) });
  const node = element('p', text, 'border-b border-base-300 bg-warning/10 px-3 py-2 text-xs', true);
  node.dataset['testid'] = 'history-offline';
  node.setAttribute('role', 'status');
  return node;
}

/** 待拉取一组（`my-changes-incoming`）：标题、数量（取内核的 ↓N）、上次检查、拉取入口与版本行；没有时写「已是最新」。 */
function incomingSection(tab: HistoryTab): HTMLElement {
  const { sync } = tab;
  const node = element('section', '', 'flex min-w-0 flex-col border-b border-base-300');
  node.dataset['testid'] = 'my-changes-incoming';
  const header = element('div', '', 'flex min-w-0 flex-wrap items-center gap-2 bg-base-200/60 px-3 py-2');
  const title = element('h3', '', 'flex items-center gap-2 text-xs font-semibold');
  title.append(icon('cloud-download', 'size-3.5'), element('span', '待拉取的版本'));
  if (sync.pullable) {
    const count = element('span', String(sync.pullable), 'badge badge-primary badge-xs', true);
    count.dataset['testid'] = 'my-changes-incoming-count';
    title.append(count);
  }
  header.append(title, checkedLine(sync));
  node.append(header);
  if (!sync.online)
    node.append(element('p', '当前离线：显示的是离线前检查到的结果', 'px-3 py-1 text-xs text-base-content/70'));
  node.append(...incomingBody(tab));
  return node;
}

/** 上次检查时间（↓N 最近一次从服务端取得的时间），悬停给出完整时刻。 */
function checkedLine(sync: SyncWorkbenchState): HTMLElement {
  if (sync.checkedAt === null) return element('span', '还没有检查过更新', 'ms-auto text-xs text-base-content/70');
  const node = element(
    'span',
    tx('上次检查：{v0}', { v0: relativeTime(sync.checkedAt) }),
    'ms-auto text-xs text-base-content/70',
    true
  );
  node.dataset['testid'] = 'my-changes-incoming-checked-at';
  node.title = dateTime(sync.checkedAt);
  return node;
}

function incomingBody(tab: HistoryTab): HTMLElement[] {
  const { sync, incoming } = tab;
  const groups = incoming?.groups.filter(group => group.versions.length) ?? [];
  if (groups.length) return [...groups.map(group => incomingGroup(tab, group)), ...incomingMore(tab), pullRow(tab)];
  if (sync.pullable === 0 || (incoming && tab.incomingRead)) {
    const node = element('p', '已是最新', 'px-3 py-2 text-xs font-medium');
    node.dataset['testid'] = 'my-changes-up-to-date';
    return [node];
  }
  if (!sync.online) return [note('当前离线，联网后可以查看待拉取的版本', 'my-changes-incoming-offline')];
  return tab.incomingRead ? [] : [loading()];
}

function incomingGroup(tab: HistoryTab, group: IncomingGroup): HTMLElement {
  const entries = group.versions.map(version => incomingEntry(version, group.kind));
  const heading = tx('{v0}（{v1}）', { v0: tx(groupTitles[entries[0].group]), v1: group.versions.length });
  const node = element('div', '', 'flex min-w-0 flex-col');
  node.setAttribute('role', 'group');
  node.setAttribute('aria-label', heading);
  node.dataset['group'] = group.kind;
  node.append(element('div', heading, 'px-3 pt-1 text-[11px] font-medium text-base-content/60', true));
  const list = element('ul', '', 'flex min-w-0 flex-col');
  list.append(...entries.map(entry => incomingRow(tab, entry, group.kind)));
  node.append(list);
  return node;
}

function incomingRow(tab: HistoryTab, entry: Entry, kind: IncomingGroup['kind']): HTMLElement {
  const row = versionLine(tab, entry, null);
  row.dataset['testid'] = 'my-changes-incoming-row';
  row.dataset['group'] = kind;
  return row;
}

/** 读到的版本少于 ↓N 时写明另有多少个更早的版本，联网时给出「继续载入」。 */
function incomingMore(tab: HistoryTab): HTMLElement[] {
  const { sync, incoming } = tab;
  if (!incoming?.groups.some(group => group.before !== null)) return [];
  const loaded = incoming.groups.reduce((sum, group) => sum + group.versions.length, 0);
  const rest = sync.pullable === null ? 0 : sync.pullable - loaded;
  const node = element('div', '', 'flex flex-col items-start gap-1 px-3 py-2');
  node.append(
    element(
      'p',
      rest > 0 ? tx('另有 {v0} 个更早的版本', { v0: rest }) : tx('还有更早的版本'),
      'text-xs text-base-content/70',
      true
    )
  );
  if (sync.online) {
    const more = button('继续载入', tab.moreIncoming, false, { tone: 'ghost', size: 'xs' });
    more.dataset['testid'] = 'my-changes-load-more';
    more.dataset['list'] = 'incoming';
    more.dataset['focusKey'] = 'more:incoming';
    node.append(more);
  }
  return [node];
}

/** 待拉取一组底部的拉取入口（与顶栏同一个判定，停用时写明原因）。 */
function pullRow(tab: HistoryTab): HTMLElement {
  const { sync } = tab;
  const node = element('div', '', 'px-3 pb-2');
  const reason = sync.pullDisabledReason;
  const pull = button('拉取', () => (reason ? undefined : tab.perform(() => sync.pull())), false, {
    icon: 'cloud-download',
    size: 'xs',
    testid: 'my-changes-incoming-pull',
    className: 'w-full'
  });
  pull.dataset['focusKey'] = 'incoming-pull';
  if (reason) {
    const text = tx('{v0}。{v1}', { v0: reason.reason, v1: reason.next });
    pull.setAttribute('aria-disabled', 'true');
    pull.setAttribute('aria-description', text);
    pull.title = text;
    pull.classList.add('btn-disabled', 'pointer-events-auto');
  }
  node.append(pull);
  return node;
}

/** 本分支或主干一组（`my-changes-history-group`）。 */
function groupSection(tab: HistoryTab, group: GroupData): HTMLElement {
  const node = element('section', '', 'flex min-w-0 flex-col border-b border-base-300');
  node.dataset['testid'] = 'my-changes-history-group';
  node.dataset['group'] = group.kind;
  const task = tab.source.task;
  const title = group.kind === 'branch' && task ? tx('本分支「{v0}」的版本', { v0: task.name }) : tx('主干的版本');
  const header = element('h3', '', 'flex items-center gap-2 bg-base-200/60 px-3 py-2 text-xs font-semibold');
  header.append(
    icon(group.kind === 'branch' ? 'git-branch' : 'git-merge', 'size-3.5'),
    element('span', title, '', true)
  );
  node.append(header, ...groupBody(tab, group));
  return node;
}

function groupBody(tab: HistoryTab, group: GroupData): HTMLElement[] {
  const task = tab.source.task;
  if (group.kind === 'branch' && task && !task.registered)
    return [note('这条分支仅在此设备：推送后才有云端版本', 'my-changes-history-local')];
  if (group.pending)
    return [tab.source.online ? loading() : note('需要联网才能读取版本历史', 'my-changes-history-offline')];
  const parts: HTMLElement[] = [];
  if (group.entries.length) {
    const list = element('ul', '', 'flex min-w-0 flex-col');
    list.setAttribute('aria-label', tx(group.kind === 'branch' ? '本分支的版本' : '主干的版本'));
    list.append(...group.entries.map(entry => historyRow(tab, entry)));
    parts.push(list);
  } else if (!group.unreached)
    parts.push(
      note(group.kind === 'branch' ? '还没有已推送的版本' : '此设备上还没有主干版本', 'my-changes-history-empty')
    );
  if (group.hasEarlier) parts.push(loadEarlier(tab, group));
  return parts;
}

/** 本分支或主干的一行（`history-row`）：行首是对比用的勾选框。 */
function historyRow(tab: HistoryTab, entry: Entry): HTMLElement {
  const row = versionLine(tab, entry, selectBox(tab, entry));
  row.dataset['testid'] = 'history-row';
  row.dataset['kind'] = entry.group === 'main' ? 'merge' : 'branch';
  return row;
}

/**
 * 一行的样子（照 GitHub Desktop 的提交行）：说明加粗一行，下面是头像首字母、人物与相对时间；待拉取的另标「尚未拉取」。整行是一个按钮，
 * 选中的带 `aria-current`；方向键在行之间移动并选中（{@link rowKeys}）。
 */
function versionLine(tab: HistoryTab, entry: Entry, lead: HTMLElement | null): HTMLElement {
  const selected = tab.state.selected === entry.id && !tab.state.compared;
  const row = element(
    'li',
    '',
    selected ?
      'flex min-w-0 items-stretch border-b border-base-300 border-l-2 border-l-primary bg-primary/10'
    : 'flex min-w-0 items-stretch border-b border-base-300 border-l-2 border-l-transparent hover:bg-base-200/70'
  );
  row.dataset['versionId'] = entry.id;
  row.dataset['pulled'] = String(entry.pulled);
  if (selected) row.dataset['selected'] = 'true';
  if (lead) row.append(lead);
  const pick = element('button', '', 'flex min-w-0 flex-1 flex-col gap-0.5 px-3 py-2 text-start');
  pick.type = 'button';
  pick.dataset['rowKey'] = entry.id;
  pick.dataset['focusKey'] = `version:${entry.id}`;
  pick.tabIndex = selected ? 0 : -1;
  if (selected) pick.setAttribute('aria-current', 'true');
  const title = element('span', '', 'flex min-w-0 items-center gap-1.5 text-sm font-semibold');
  const text = versionTitle(entry.label);
  text.classList.add('min-w-0', 'truncate');
  if (entry.label.merged) title.append(icon('git-merge', 'size-3.5 shrink-0 text-[#8957e5]'));
  title.append(text);
  const byline = element('span', '', 'flex min-w-0 flex-wrap items-center gap-x-1.5 text-xs text-base-content/70');
  byline.append(
    initial(entry.label.person),
    element('span', tx('{v0}：{v1}', { v0: entry.label.role, v1: entry.label.person }), 'min-w-0 truncate', true),
    element('span', '·', '', true),
    time(entry.createdAt)
  );
  if (!entry.pulled) {
    const mark = badge('尚未拉取', 'warning');
    mark.dataset['testid'] = 'my-changes-incoming-pending';
    mark.classList.add('badge-xs');
    byline.append(mark);
  }
  pick.append(title, byline);
  // 整行可点（点在行内任意位置都选中它）；行首的勾选框自己拦下点击，不选中这一行
  row.addEventListener('click', () => tab.select(entry.id, true));
  row.append(pick);
  return row;
}

/** 头像的首字母圆点（人物名为空时不画）。 */
function initial(person: string): HTMLElement {
  const node = element(
    'span',
    person.slice(0, 1).toUpperCase(),
    'inline-grid size-4 shrink-0 place-items-center rounded-full bg-base-300 text-[9px] font-bold text-base-content/70',
    true
  );
  node.setAttribute('aria-hidden', 'true');
  return node;
}

function time(at: string | number): HTMLTimeElement {
  const node = document.createElement('time');
  node.dateTime = new Date(at).toISOString();
  node.textContent = relativeTime(at);
  node.title = dateTime(at);
  return node;
}

/** 左栏的方向键：在行按钮之间上下移动并选中（Home / End 到首尾）；只有选中的那一行在 Tab 序列里。 */
function rowKeys(list: HTMLElement, tab: HistoryTab): void {
  const rows = () => [...list.querySelectorAll<HTMLElement>('button[data-row-key]')];
  const all = rows();
  if (all.length && !all.some(node => node.tabIndex === 0)) all[0].tabIndex = 0;
  list.addEventListener('keydown', event => {
    const target = event.target as HTMLElement;
    const items = rows();
    const index = items.indexOf(target);
    if (index < 0) return;
    const next =
      event.key === 'ArrowDown' ? Math.min(index + 1, items.length - 1)
      : event.key === 'ArrowUp' ? Math.max(index - 1, 0)
      : event.key === 'Home' ? 0
      : event.key === 'End' ? items.length - 1
      : -1;
    if (next < 0) return;
    event.preventDefault();
    tab.select(items[next].dataset['rowKey']!, false);
  });
}

/**
 * 地址指向的版本（「在历史里查看」）：每次重绘都给那一行标上 `data-located`（重绘会换掉行元素），第一次画出它时滚动过去。
 */
function locate(tab: HistoryTab, list: HTMLElement): void {
  const target = tab.state.located;
  if (!target) return;
  const row = [...list.querySelectorAll<HTMLElement>('li[data-version-id]')].find(
    node => node.dataset['versionId'] === target
  );
  if (!row) return;
  row.dataset['located'] = 'true';
  if (tab.state.scrolled === target) return;
  tab.state.scrolled = target;
  queueMicrotask(() => row.scrollIntoView?.({ block: 'center' }));
}

/** 「加载更早的版本」：离线时保留、可聚焦，写明需要联网。 */
function loadEarlier(tab: HistoryTab, group: GroupData): HTMLElement {
  const { source, perform } = tab;
  const offline = source.online ? null : { code: 'offline', reason: '需要联网', id: `${tab.id}-earlier-${group.kind}` };
  const wrap = element('div', '', 'flex flex-col items-start gap-1 px-3 py-2');
  wrap.append(
    ...gated('加载更早的版本', () => perform(() => source.loadEarlierCommits(group.position)), offline, {
      tone: 'ghost',
      size: 'xs',
      testid: 'history-earlier'
    })
  );
  return wrap;
}

// —— 对比 ——

/** 行首的勾选框（`history-select`）：同一组里至多勾两个；已勾两个时其余停用（保留焦点，读出原因）；勾另一组的会换掉之前勾的。 */
function selectBox(tab: HistoryTab, entry: Entry): HTMLElement {
  const { state } = tab;
  const wrap = element('label', '', 'flex shrink-0 cursor-pointer items-start ps-2 pt-2.5');
  wrap.addEventListener('click', event => event.stopPropagation());
  const box = element('input', '', 'checkbox checkbox-xs');
  box.type = 'checkbox';
  box.dataset['testid'] = 'history-select';
  box.dataset['versionId'] = entry.id;
  box.dataset['focusKey'] = `select:${entry.id}`;
  box.setAttribute('aria-label', tx('选择「{v0}」用于对比', { v0: entry.label.text }));
  box.setAttribute('aria-describedby', `${tab.id}-compare-count`);
  const kind = entry.group === 'branch' ? 'branch' : 'main';
  box.checked = state.checkedGroup === kind && state.checked.includes(entry.id);
  if (state.checked.length >= 2 && !box.checked && state.checkedGroup === kind)
    box.setAttribute('aria-disabled', 'true');
  box.addEventListener('click', event => {
    if (box.getAttribute('aria-disabled') === 'true') event.preventDefault();
  });
  box.addEventListener('change', () => {
    const same = state.checkedGroup === kind ? state.checked : [];
    state.checked = box.checked ? [...same, entry.id] : same.filter(id => id !== entry.id);
    state.checkedGroup = state.checked.length ? kind : null;
    tab.redraw();
  });
  wrap.append(box);
  return wrap;
}

/** 对比栏（`history-compare-bar`）：勾选数（读屏读出）与「对比」入口；不是正好两个、或离线时停用并写明原因。 */
function compareBar(tab: HistoryTab): HTMLElement {
  const { state, source } = tab;
  const bar = element('div', '', 'flex items-center gap-2 border-b border-base-300 px-3 py-1.5');
  bar.dataset['testid'] = 'history-compare-bar';
  const count = element(
    'p',
    state.checked.length >= 2 ?
      tx('已选 {v0} 个版本：取消一个才能另选', { v0: state.checked.length })
    : tx('已选 {v0} 个版本：选两个版本对比', { v0: state.checked.length }),
    'min-w-0 flex-1 text-xs text-base-content/70',
    true
  );
  count.id = `${tab.id}-compare-count`;
  count.dataset['testid'] = 'history-compare-count';
  count.setAttribute('aria-live', 'polite');
  const gate =
    state.checked.length !== 2 ? { code: 'select-two', reason: '先选两个版本', id: `${tab.id}-compare-reason` }
    : !source.online ? { code: 'offline', reason: '需要联网', id: `${tab.id}-compare-reason` }
    : null;
  const [entry, reason] = gated('对比', () => tab.perform(() => compare(tab)), gate, {
    icon: 'git-compare',
    size: 'xs',
    testid: 'history-compare'
  });
  // 侧栏窄：停用原因只给读屏（经 aria-describedby 读出），不另占一行
  reason?.classList.add('sr-only');
  bar.append(count, entry, ...(reason ? [reason] : []));
  return bar;
}

/** 对比两个勾选的版本：按在列表里的位置定较早与较晚，勾选顺序不影响方向；超过上限时写明原因，不显示部分结果。 */
async function compare(tab: HistoryTab): Promise<void> {
  const { source, state } = tab;
  const position: HistoryBranch =
    state.checkedGroup === 'branch' && source.task ? { taskId: source.task.context.taskId } : { branch: 'shared' };
  const commits = source.commitHistory(position)?.commits ?? [];
  const [newer, older] = commits.filter(commit => state.checked.includes(commit.id));
  if (!newer || !older) return;
  try {
    const diff = await source.compareVersions(position, older.id, newer.id);
    state.compared = { older, newer, diff };
  } catch (error) {
    const limit = (error as { code?: unknown }).code === 'limit';
    state.compared = {
      older,
      newer,
      error: limit ? '两个版本之间的差异超过上限：请选更近的两个版本' : readableError(error).message
    };
  }
  tab.redraw();
  queueMicrotask(() => document.querySelector<HTMLElement>('[data-testid="history-compare-result"] h3')?.focus());
}

/** 对比结果（`history-compare-result`）：写明较早与较晚的版本，下面是净差异表；失败时只写原因。 */
function compareResult(tab: HistoryTab, result: Compared): HTMLElement {
  const { source } = tab;
  const node = element('section', '', 'flex min-w-0 flex-col gap-3 p-4');
  node.dataset['testid'] = 'history-compare-result';
  const heading = element('h3', '两个版本的对比', 'text-base font-semibold');
  heading.tabIndex = -1;
  const members = source.snapshot?.members ?? [];
  const older = versionLabel(result.older, members, source.user);
  const newer = versionLabel(result.newer, members, source.user);
  const sides = element('dl', '', 'grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm');
  const side = (term: string, label: VersionLabel, commit: CommitSummary, testid: string) => {
    const value = element('dd', '', 'min-w-0 break-all');
    value.dataset['testid'] = testid;
    value.dataset['versionId'] = commit.id;
    value.append(versionTitle(label), element('span', ' · ', '', true), time(commit.createdAt));
    sides.append(element('dt', term, 'text-base-content/70'), value);
  };
  side('较早的版本', older, result.older, 'history-compare-older');
  side('较晚的版本', newer, result.newer, 'history-compare-newer');
  const close = button(
    '关闭对比',
    () => {
      tab.state.compared = null;
      tab.redraw();
    },
    false,
    { tone: 'ghost', size: 'xs', icon: 'x' }
  );
  close.classList.add('self-start');
  node.append(heading, sides);
  const schema = source.schema();
  if (result.error) {
    const reason = alert(result.error, 'warning');
    reason.dataset['testid'] = 'history-compare-error';
    node.append(reason);
  } else if (result.diff && schema)
    node.append(
      diffTable(result.diff.before, result.diff.after, schema, {
        key: `compare:${result.older.id}:${result.newer.id}`,
        columns: ['较早', '较晚']
      })
    );
  node.append(close);
  return node;
}

// —— 详情 ——

/**
 * 右栏：对比结果，或选中版本的详情；都没有时写明怎么选。
 *
 * @param tab - 页签的数据与回调
 * @returns 右栏内容
 */
export function historyDetail(tab: HistoryTab): HTMLElement {
  if (tab.state.compared) return compareResult(tab, tab.state.compared);
  const entry = selectedEntry(tab);
  if (!entry) {
    const node = element(
      'div',
      '',
      'grid h-full min-h-48 place-items-center p-6 text-center text-sm text-base-content/70'
    );
    node.append(element('p', '选一个版本，查看它改了哪些记录'));
    return node;
  }
  return versionDetail(tab, entry);
}

/** 选中的版本：先在列表里找，找不到（例如从审计跳来的、不在当前分支历史里的主干版本）时按标识读它的内容。 */
function selectedEntry(tab: HistoryTab): Entry | null {
  const id = tab.state.selected;
  if (!id) return null;
  const listed = allEntries(tab).find(entry => entry.id === id);
  if (listed) return listed;
  const content = contentOf(tab.source, id);
  return content ? entryOf(tab.source, content, 'main', true) : null;
}

/**
 * 页签里列出的全部版本，按列表顺序：待拉取、本分支、主干。
 *
 * @param tab - 页签
 * @returns 版本
 */
function allEntries(tab: HistoryTab): Entry[] {
  const incoming =
    tab.incoming?.groups.flatMap(group => group.versions.map(version => incomingEntry(version, group.kind))) ?? [];
  return [...incoming, ...readGroups(tab).flatMap(group => group.entries)];
}

/**
 * 历史页签里第一个版本的标识（页面在没有选中时默认选它，照 GitHub Desktop）。
 *
 * @param tab - 页签
 * @returns 版本标识；没有版本时为 null
 */
export function firstVersion(tab: HistoryTab): string | null {
  return allEntries(tab)[0]?.id ?? null;
}

function contentOf(source: MyChangesHistorySource, id: string): CommitContent | undefined {
  return source.online ? source.commitContent(id) : source.loadedCommitContent(id);
}

/** 一个版本的详情：版本头、改动的记录与选中记录的字段差异（或完整数据）。 */
function versionDetail(tab: HistoryTab, entry: Entry): HTMLElement {
  const node = element('section', '', '@container flex min-h-0 min-w-0 flex-1 flex-col');
  node.dataset['testid'] = 'history-detail';
  node.dataset['versionId'] = entry.id;
  node.setAttribute('aria-label', tx('版本详情'));
  const content = contentOf(tab.source, entry.id);
  node.append(detailHeader(tab, entry, content), detailBody(tab, entry, content));
  return node;
}

/** 版本头（照 GitHub Desktop 的提交详情头）：说明、人物与时间、版本标识与复制、来自哪条分支、改了几条记录，以及动作。 */
function detailHeader(tab: HistoryTab, entry: Entry, content: CommitContent | undefined): HTMLElement {
  const header = element('header', '', 'flex min-w-0 flex-col gap-2 border-b border-base-300 px-4 py-3');
  const heading = element('h3', '', 'flex min-w-0 items-start gap-2 text-base font-semibold');
  if (entry.label.merged) heading.append(icon('git-merge', 'mt-1 size-4 shrink-0 text-[#8957e5]'));
  const title = versionTitle(entry.label);
  title.classList.add('min-w-0', 'break-all');
  heading.append(title);
  const meta = element('div', '', 'flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-base-content/80');
  meta.append(
    initial(entry.label.person),
    element('span', tx('{v0}：{v1}', { v0: entry.label.role, v1: entry.label.person }), '', true),
    time(entry.createdAt),
    idChip(entry.id)
  );
  const fact = tab.source.versionFacts(content ? [content] : []).get(entry.id);
  const origin = fact?.origin;
  if (origin) {
    const from =
      origin.branch === null ?
        element('span', tx('来自变更请求「{v0}」', { v0: origin.title }), '', true)
      : element('span', tx('来自分支「{v0}」', { v0: origin.branch }), '', true);
    from.dataset['testid'] = 'history-origin';
    meta.append(from);
  }
  if (fact?.records !== undefined) {
    const count = element('span', tx('改了 {v0} 条记录', { v0: fact.records }), '', true);
    count.dataset['testid'] = 'history-records';
    meta.append(count);
  }
  if (!entry.pulled) {
    const mark = badge('尚未拉取到此设备', 'warning');
    mark.dataset['testid'] = 'history-not-pulled';
    meta.append(mark);
  }
  if (!listedIn(tab, entry.id)) {
    const outside = element('span', '这个版本不在当前分支的历史里', 'text-base-content/60');
    outside.dataset['testid'] = 'history-outside';
    meta.append(outside);
  }
  header.append(heading, meta);
  const actions = detailActions(tab, entry, content);
  if (actions.length) {
    const bar = element('div', '', 'flex flex-wrap items-start gap-2');
    bar.append(...actions);
    header.append(bar);
  }
  return header;
}

function listedIn(tab: HistoryTab, id: string): boolean {
  return allEntries(tab).some(entry => entry.id === id);
}

/** 版本标识：短写，悬停与 `title` 给完整标识；旁边是复制完整标识。 */
function idChip(id: string): HTMLElement {
  const node = element('span', '', 'inline-flex items-center gap-1');
  const code = element('code', shortId(id), 'rounded bg-base-200 px-1 font-mono text-[11px]', true);
  code.title = id;
  const copy = button('复制完整的版本标识', () => navigator.clipboard?.writeText(id), false, {
    tone: 'ghost',
    size: 'xs',
    icon: 'copy',
    iconOnly: true,
    className: 'btn-square h-5 min-h-5 w-5'
  });
  copy.dataset['testid'] = 'history-copy-id';
  node.append(code, copy);
  return node;
}

/** 版本头上的动作：查看变更请求（合并版本）、恢复到此版本（主干上的版本，有编辑权时）、查看完整数据。 */
function detailActions(tab: HistoryTab, entry: Entry, content: CommitContent | undefined): HTMLElement[] {
  const { source, perform } = tab;
  const actions: HTMLElement[] = [];
  const candidateId = entry.candidateId ?? content?.candidateId;
  if (candidateId !== undefined)
    actions.push(
      button(
        '查看变更请求',
        () => perform(async () => tab.openChangeRequest(await source.changeRequestOf(candidateId))),
        false,
        { icon: 'git-pull-request', size: 'xs', testid: 'history-open-request' }
      )
    );
  if (source.feature('restore-version').state === 'available') actions.push(...restoreEntry(tab, entry));
  if (content && source.schema()) {
    const full = tab.state.fullData === entry.id;
    const toggle = button(
      full ? '查看改动的记录' : '查看这个版本的完整数据',
      () => {
        tab.state.fullData = full ? null : entry.id;
        tab.redraw();
      },
      false,
      { tone: 'ghost', size: 'xs', icon: full ? 'file-diff' : 'database', testid: 'history-full-data' }
    );
    toggle.setAttribute('aria-pressed', String(full));
    actions.push(toggle);
  }
  return actions;
}

/** 详情的主体：读到之前占位，离线且没读过时写明需要联网；读到后是改动的记录与字段差异，或只读的完整数据。 */
function detailBody(tab: HistoryTab, entry: Entry, content: CommitContent | undefined): HTMLElement {
  const schema = tab.source.schema();
  if (!content || !schema) {
    const node = element('div', '', 'p-4');
    node.append(tab.source.online ? loading() : note('需要联网才能读取这个版本的改动', 'history-needs-online'));
    return node;
  }
  if (tab.state.fullData === entry.id) {
    const node = element('div', '', 'min-h-0 flex-1 overflow-auto p-4');
    node.dataset['testid'] = 'history-full';
    node.append(readOnlyRecords(content.records, schema));
    return node;
  }
  return recordsAndDiff(tab, entry, commitChangesRecords(content, schema));
}

/** 照 GitHub Desktop 的提交详情：左边是改动的记录（状态方块在右），右边是选中记录的字段改前与改后。 */
function recordsAndDiff(tab: HistoryTab, entry: Entry, changes: BranchCommitChanges): HTMLElement {
  const node = element('div', '', 'grid min-h-0 flex-1 grid-cols-1 @2xl:grid-cols-[16rem_minmax(0,1fr)]');
  if (!changes.records.length) {
    node.append(note('这个版本没有数据变化', 'history-no-records'));
    return node;
  }
  const chosen =
    tab.state.record?.version === entry.id && changes.records.some(record => record.id === tab.state.record?.id) ?
      tab.state.record.id
    : changes.records[0].id;
  const list = element('div', '', 'flex min-h-0 min-w-0 flex-col border-base-300 @2xl:border-e');
  const header = element(
    'p',
    tx('改动的记录（{v0}）', { v0: changes.records.length }),
    'border-b border-base-300 bg-base-200/60 px-3 py-1.5 text-center text-xs',
    true
  );
  const rows = element('ul', '', 'min-h-0 overflow-auto');
  rows.dataset['testid'] = 'history-detail-records';
  rows.setAttribute('aria-label', tx('改动的记录'));
  for (const record of changes.records) {
    const on = record.id === chosen;
    const item = element('li');
    const pick = element(
      'button',
      '',
      on ?
        'flex w-full min-w-0 items-center gap-2 border-b border-base-300 bg-base-300/60 px-3 py-1.5 text-start text-sm'
      : 'flex w-full min-w-0 items-center gap-2 border-b border-base-300 px-3 py-1.5 text-start text-sm hover:bg-base-200'
    );
    pick.type = 'button';
    pick.dataset['testid'] = 'history-detail-record';
    pick.dataset['recordId'] = record.id;
    pick.dataset['entity'] = record.entity;
    pick.dataset['changeKind'] = record.kind;
    pick.dataset['focusKey'] = `record:${record.id}`;
    if (on) pick.setAttribute('aria-current', 'true');
    pick.append(
      userElement('span', record.title, 'min-w-0 flex-1 truncate'),
      element('span', tx(record.entityLabel), 'shrink-0 text-xs text-base-content/60', true),
      statusMark(record.kind)
    );
    pick.addEventListener('click', () => {
      tab.state.record = { version: entry.id, id: record.id };
      tab.redraw();
    });
    item.append(pick);
    rows.append(item);
  }
  list.append(header, rows);
  const record = changes.records.find(item => item.id === chosen)!;
  node.append(list, recordDiff(record.title, record.entityLabel, record.kind, changes.detail(chosen)));
  return node;
}

/** 修改状态的方块（照 GitHub Desktop：新增绿、修改黄、删除红），读屏读出状态词。 */
export function statusMark(kind: 'insert' | 'update' | 'delete' | 'insert-delete'): HTMLElement {
  const marks: Readonly<Record<typeof kind, { icon: IconName; tone: string; label: string }>> = {
    insert: { icon: 'square-plus', tone: 'text-success', label: '新增' },
    update: { icon: 'square-dot', tone: 'text-warning', label: '修改' },
    delete: { icon: 'square-minus', tone: 'text-error', label: '删除' },
    'insert-delete': { icon: 'square-minus', tone: 'text-base-content/50', label: '新增后又删除' }
  };
  const mark = marks[kind];
  const node = element('span', '', `inline-flex shrink-0 items-center ${mark.tone}`);
  node.dataset['operation'] = kind;
  node.title = tx(mark.label);
  node.append(icon(mark.icon, 'size-4'), element('span', mark.label, 'sr-only'));
  return node;
}

/** 选中记录的字段差异（`history-detail-diff`）：改了的字段写改前（红）与改后（绿），其余字段原样列出作上下文。 */
function recordDiff(
  title: string,
  entityLabel: string,
  kind: 'insert' | 'update' | 'delete',
  detail: BranchRecordDetail | undefined
): HTMLElement {
  const node = element('section', '', 'flex min-h-0 min-w-0 flex-col');
  node.dataset['testid'] = 'history-detail-diff';
  const head = element(
    'div',
    '',
    'flex min-w-0 items-center gap-2 border-b border-base-300 bg-base-200/60 px-3 py-1.5'
  );
  head.append(
    userElement('span', title, 'min-w-0 truncate text-sm font-medium'),
    element('span', tx(entityLabel), 'text-xs text-base-content/60', true),
    statusMark(kind)
  );
  node.append(head);
  if (!detail) return node;
  const changed = new Map(detail.changes.map(change => [change.name, change]));
  const table = element('table', '', 'table table-sm');
  const thead = element('thead');
  const labels = element('tr');
  for (const label of ['字段', '改前', '改后']) labels.append(element('th', label));
  thead.append(labels);
  const body = element('tbody');
  for (const change of detail.changes)
    body.append(diffLine(change.name, change.label, change.before, change.after, true));
  for (const field of detail.fields)
    if (!changed.has(field.name)) body.append(diffLine(field.name, field.label, field.text, field.text, false));
  table.append(thead, body);
  const frame = element('div', '', 'min-h-0 overflow-auto');
  frame.append(table);
  node.append(frame);
  return node;
}

function diffLine(name: string, label: string, before: string, after: string, changed: boolean): HTMLElement {
  const row = element('tr', '', changed ? '' : 'text-base-content/60');
  row.dataset['testid'] = 'history-detail-field';
  row.dataset['field'] = name;
  row.dataset['changed'] = String(changed);
  row.append(
    element('td', label, 'font-medium'),
    userElement('td', before, changed ? 'break-all bg-error/10' : 'break-all'),
    userElement('td', after, changed ? 'break-all bg-success/10' : 'break-all')
  );
  return row;
}

// —— 恢复 ——

/** 恢复入口为什么停用（ADMIN-US-258 AC#2、AC#5）：分支上的版本、尚未拉取、此设备主干的最新版本；可以恢复时为 null。 */
function restoreGate(tab: HistoryTab, entry: Entry) {
  const id = `${tab.id}-restore-reason-${entry.id}`;
  if (entry.group === 'branch' || entry.group === 'incoming-branch')
    return { code: 'branch-version', reason: '分支上的版本不能恢复：只能恢复到主干上的版本', id };
  if (!entry.pulled) return { code: 'not-pulled', reason: '这个版本尚未拉取到此设备：先拉取再恢复', id };
  if (entry.id === tab.source.localMainHead())
    return { code: 'latest', reason: '这就是此设备主干的最新版本，没有需要恢复的改动', id };
  return null;
}

/** 恢复入口（`history-restore`）：可以恢复时打开确认框；尚未拉取时另给拉取入口。 */
function restoreEntry(tab: HistoryTab, entry: Entry): HTMLElement[] {
  const gate = restoreGate(tab, entry);
  const parts = gated('恢复到此版本', () => confirmRestore(tab, entry), gate, {
    icon: 'undo-2',
    size: 'xs',
    testid: 'history-restore'
  });
  if (gate?.code === 'not-pulled')
    parts.push(
      button('拉取', () => tab.perform(() => tab.sync.pull()), false, {
        icon: 'cloud-download',
        tone: 'primary',
        size: 'xs',
        testid: 'history-pull'
      })
    );
  const wrap = element('div', '', 'flex flex-col items-start gap-1');
  wrap.append(...parts);
  return [wrap];
}

/** 本机主干头在云端主干历史（已读到的）里的位置：其上的版本此设备尚未拉取。 */
function pulledFrom(source: MyChangesHistorySource, commits: readonly CommitSummary[], hasEarlier: boolean): number {
  const local = source.localMainHead();
  if (local === null) return 0;
  const index = commits.findIndex(commit => commit.id === local);
  if (index >= 0) return index;
  return local === source.snapshot?.root || hasEarlier ? commits.length : 0;
}

/**
 * 恢复的确认框（`history-restore-confirm`，ADMIN-US-258 AC#4）：写明会新建一条分支（名称是「恢复到」加这个版本的说明）、会撤销这个版本之后几个
 * 已拉取的版本带来的改动、不改动主干与当前分支、不会自动推送；此设备的主干落后云端时另写落后的版本数并给出先拉取的入口（仍可继续，恢复以此设备
 * 的主干为准）。取消零变化；被未保存的输入拦下时焦点回到那张表单。
 */
function confirmRestore(tab: HistoryTab, entry: Entry): void {
  const { source, perform } = tab;
  const shared = source.commitHistory({ branch: 'shared' });
  const commits = shared?.commits ?? [];
  const firstPulled = pulledFrom(source, commits, shared?.hasEarlier ?? false);
  const index = commits.findIndex(commit => commit.id === entry.id);
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const { dialog, box, close } = modal('恢复到此版本', { icon: 'undo-2' });
  dialog.dataset['testid'] = 'history-restore-confirm';
  const facts = element('ul', '', 'list-disc space-y-1 pl-5 text-sm');
  const line = (text: string, testid: string) => {
    const item = element('li', text, '', true);
    item.dataset['testid'] = testid;
    facts.append(item);
  };
  line(
    tx('会新建一条分支「{v0}」，数据恢复成这个版本时的样子', { v0: tx('恢复到 {v0}', { v0: entry.label.text }) }),
    'history-restore-name'
  );
  line(
    tx('会撤销这个版本之后 {v0} 个版本带来的改动', { v0: Math.max(index - firstPulled, 0) }),
    'history-restore-undo'
  );
  line(tx('不改动主干与当前分支，历史一行不少'), 'history-restore-keep');
  line(tx('不会自动推送：恢复出的修改推送并合并后才进入主干'), 'history-restore-push');
  box.append(facts);
  if (firstPulled > 0) {
    const behind = element('div', '', 'space-y-2');
    behind.append(
      element('p', tx('此设备的主干落后云端 {v0} 个版本：恢复以此设备的主干为准', { v0: firstPulled }), '', true),
      button(
        '先拉取',
        () => {
          close();
          return perform(() => tab.sync.pull());
        },
        false,
        { icon: 'cloud-download', size: 'xs', testid: 'history-restore-pull' }
      )
    );
    const warning = alert(behind, 'warning');
    warning.dataset['testid'] = 'history-restore-behind';
    box.append(warning);
  }
  const cancel = button(
    '取消',
    () => {
      close();
      opener?.focus();
    },
    false,
    { testid: 'history-restore-cancel' }
  );
  const accept = button(
    '恢复',
    () => {
      close();
      return perform(() => restore(tab, entry));
    },
    false,
    { tone: 'primary', icon: 'undo-2', testid: 'history-restore-accept' }
  );
  box.append(modalActions(cancel, accept));
  dialog.addEventListener('cancel', () => opener?.focus());
  dialog.showModal();
}

/** 确认之后恢复：被未保存的输入拦下时焦点回到那张表单（AC#6）。 */
async function restore(tab: HistoryTab, entry: Entry): Promise<void> {
  try {
    await tab.source.restoreVersion(entry.id, entry.label.text, tab.unpushed());
  } catch (error) {
    if ((error as { code?: unknown }).code === 'unsaved') queueMicrotask(focusOpenForm);
    throw error;
  }
}

// —— 小件 ——

/**
 * 做不了时保留、可聚焦的入口：`aria-disabled`，原因写在入口下方并经 `aria-describedby` 读出，原因码记在 `data-disabled-reason`，点击不执行。
 * 可以做时就是普通按钮。
 */
function gated(
  text: string,
  action: () => void | Promise<unknown>,
  gate: { readonly code: string; readonly reason: string; readonly id: string } | null,
  options: ButtonOptions & { readonly testid: string }
): HTMLElement[] {
  const node = button(text, () => (gate ? undefined : action()), false, options);
  node.dataset['focusKey'] = options.testid;
  if (!gate) return [node];
  const reason = element('p', gate.reason, 'text-xs text-base-content/70');
  reason.id = gate.id;
  reason.dataset['testid'] = `${options.testid}-reason`;
  reason.dataset['code'] = gate.code;
  node.setAttribute('aria-disabled', 'true');
  node.setAttribute('aria-describedby', reason.id);
  node.dataset['disabledReason'] = gate.code;
  node.title = tx(gate.reason);
  node.classList.add('btn-disabled', 'pointer-events-auto');
  return [node, reason];
}

function note(text: string, testid: string): HTMLElement {
  const node = element('p', text, 'px-3 py-2 text-xs text-base-content/70');
  node.dataset['testid'] = testid;
  return node;
}
