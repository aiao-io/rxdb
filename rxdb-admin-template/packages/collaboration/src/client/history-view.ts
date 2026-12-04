import type { VersionDiff } from '../derive.js';
import type { Audit, CommitSummary } from '../model.js';
import type { VersionOrigin } from '../reader.js';
import type { HistoryBranch, HistoryView } from './commit-history.js';
import type { CollaborationController } from './controller.js';
import { changeTable, diffTable } from './diff-table.js';
import { lazyDetails, type Disclosures } from './disclosure.js';
import {
  alert,
  badge,
  button,
  code,
  element,
  loading,
  modal,
  modalActions,
  section,
  select,
  type ButtonOptions,
  type Perform
} from './elements.js';
import { readableError } from './error-text.js';
import { dateTime, personName, shortId, timeElement, versionLabel, versionTitle, type VersionLabel } from './format.js';
import { icon } from './icons.js';
import { auditLabel } from './pr-view.js';
import { readOnlyRecords } from './records-view.js';
import { workbenchPath } from './space-directory.js';
import { focusOpenForm } from './space-leave.js';
import { tx } from './translate.js';
import type { VersionFact } from './version-facts.js';

/** 共享分支：历史只列共享分支上的提交（即各次合并产生的提交）。 */
const shared = { branch: 'shared' } as const;

/**
 * 历史页的地址（ADMIN-US-258）：站点根下的 `/history`；位置（分支标识，主干不写）与要定位的版本写在查询参数里。位置是页面内的查看筛选，
 * 与我当前所在的分支无关。
 *
 * @param target - 位置与要定位的版本
 * @returns 站内地址
 */
export function historyPath(
  target: { readonly branch?: string | null; readonly version?: string | null } = {}
): string {
  const query = new URLSearchParams();
  if (target.branch) query.set('branch', target.branch);
  if (target.version) query.set('version', target.version);
  const search = query.toString();
  return search ? `${workbenchPath('history')}?${search}` : workbenchPath('history');
}

/**
 * 从地址的查询串读历史页的位置与要定位的版本（ADMIN-US-258）。
 *
 * @param search - 地址的查询串（可带 `?`）
 * @returns 位置（主干为 null）与要定位的版本
 */
export function historyLocationOf(search: string): { branch: string | null; version: string | null } {
  const query = new URLSearchParams(search);
  return { branch: query.get('branch') || null, version: query.get('version') || null };
}

/** 历史页的可选项（ADMIN-US-258）。 */
export interface HistoryViewOptions {
  /** 打开一条已读进团队页的变更请求（切到变更请求分区并选中它） */
  readonly openChangeRequest: (prId: string) => void;
  /** 站内导航：换位置、点到来源分支时写进地址 */
  readonly navigate: (path: string) => void;
  /** 拉取（内核的拉取）：尚未拉取的版本先拉取；不给时没有拉取入口 */
  readonly pull?: () => Promise<void>;
  /** 当前分支此刻的 ↑N（内核现算），恢复时记进它的本机记录 */
  readonly unpushed?: () => number;
}

/** 历史页在重绘之间保留的状态（页面整块重绘），按控制器记。 */
interface PageState {
  /** 勾选与对比所属的位置（换位置即清空） */
  position: string;
  /** 勾选的版本，按勾选顺序，至多两个 */
  selected: string[];
  /** 对比结果；没有对比时为 null */
  compared: Compared | null;
  /** 当前位置第一页读到的时间（离线时写明读取时间） */
  readAt: number | null;
  /** 已按地址定位过的版本（只定位一次） */
  located: string | null;
}
/** 一次对比：较早与较晚的版本，以及净差异或失败的原因。 */
interface Compared {
  readonly older: CommitSummary;
  readonly newer: CommitSummary;
  readonly diff?: VersionDiff;
  readonly error?: string;
}
const pages = new WeakMap<CollaborationController, PageState>();
const pageOf = (controller: CollaborationController, position: string): PageState => {
  const known = pages.get(controller);
  if (known?.position === position) return known;
  const fresh: PageState = { position, selected: [], compared: null, readAt: null, located: known?.located ?? null };
  pages.set(controller, fresh);
  return fresh;
};

/**
 * 「历史」页（`/history`，ADMIN-US-258）：版本历史与审计日志。版本历史按位置列出——主干（默认）或任一条已登记的分支（位置选择器
 * `history-position`，写在地址的查询参数里）——新的在上，每页 50 行，还有更早的版本时在末尾提供加载入口。每行写明说明（主干上的写作
 * 「合并：〈变更请求标题〉」）、合并人或作者、来自哪条分支、时间与改了几条记录，此设备尚未拉取的主干版本另行标出；展开后列出逐字段的改前与
 * 改后，可以只读查看这个版本的完整数据。任选同一列表里的两个版本对比净差异；有编辑权时可以把主干上的旧版本恢复成一条新分支上的修改
 * （确认框写明后果）。离线时已读到的内容照常可读，需要联网的入口保留、写明原因。
 *
 * @param options - 打开变更请求、导航、拉取与 ↑N
 */
export function historyView(
  controller: CollaborationController,
  perform: Perform,
  disclosures: Disclosures,
  options: HistoryViewOptions
): HTMLElement {
  const view = element('div', '', 'space-y-4');
  view.dataset['testid'] = 'history-page';
  view.append(
    versionHistory(controller, perform, disclosures, options),
    auditTimeline(controller, perform, disclosures)
  );
  return view;
}

/** 位置选择器里的一条分支：名称与所有者。 */
function positionChoices(controller: CollaborationController, current: string | null) {
  const members = controller.snapshot?.members ?? [];
  const branches = controller.historyBranches(current)?.tasks ?? [];
  const choices = [{ value: '', label: tx('主干') }];
  for (const task of [...branches].reverse())
    choices.push({ value: task.id, label: `${task.name} · ${personName(members, task.ownerId, controller.user)}` });
  if (current && !branches.some(task => task.id === current)) choices.push({ value: current, label: shortId(current) });
  return choices;
}

/** 版本历史一段：位置选择、对比、版本列表与加载更早。 */
function versionHistory(
  controller: CollaborationController,
  perform: Perform,
  disclosures: Disclosures,
  options: HistoryViewOptions
): HTMLElement {
  const location = historyLocationOf(window.location.search);
  const position: HistoryBranch = location.branch ? { taskId: location.branch } : shared;
  const state = pageOf(controller, location.branch ?? '');
  const commits = section(location.branch ? '分支的版本' : '主干历史', {
    icon: 'history',
    description:
      location.branch ?
        '这条分支上已推送的版本，新的在上；分支上的版本可以查看与对比，只能恢复到主干上的版本'
      : '每次合并都在主干上形成一个版本；可以把主干上的旧版本恢复成一条新分支上的修改，主干与历史都不会被改动'
  });
  const picker = select('位置', positionChoices(controller, location.branch), location.branch ?? '');
  picker.control.dataset['testid'] = 'history-position';
  // 取值只来自地址：不进表单草稿，否则点到另一条分支或回到主干之后重绘会按上次选的恢复，选择器与列表对不上
  delete picker.control.dataset['formKey'];
  picker.control.addEventListener('change', () => options.navigate(historyPath({ branch: picker.control.value })));
  picker.wrapper.classList.add('max-w-sm');
  commits.append(picker.wrapper);
  const history = controller.commitHistory(position);
  if (history && controller.online) state.readAt ??= Date.now();
  if (!controller.online) commits.append(offlineNote(state));
  if (!history) {
    commits.append(
      controller.online ? loading() : needsOnline('历史需要联网读取：恢复联网后即可查看', 'history-unread')
    );
    return commits;
  }
  const page = { controller, perform, disclosures, options, position, state, history, location };
  commits.append(...compareArea(page), versionList(page));
  if (history.hasEarlier) commits.append(loadEarlier(page));
  return commits;
}

/** 一次重绘里历史页用到的全部上下文。 */
interface HistoryPage {
  readonly controller: CollaborationController;
  readonly perform: Perform;
  readonly disclosures: Disclosures;
  readonly options: HistoryViewOptions;
  readonly position: HistoryBranch;
  readonly state: PageState;
  readonly history: HistoryView;
  readonly location: { readonly branch: string | null; readonly version: string | null };
}

/** 离线时的说明（`history-offline`）：已读到的内容照常可读，写明离线与读取时间。 */
function offlineNote(state: PageState): HTMLElement {
  const text =
    state.readAt === null ?
      tx('当前离线：只显示本次已读到的内容')
    : tx('当前离线：显示的是 {v0} 读到的内容；没读过的改动、更早的版本与对比需要联网', { v0: dateTime(state.readAt) });
  const node = alert(text, 'warning');
  node.dataset['testid'] = 'history-offline';
  return node;
}

/** 需要联网才能读取的说明（离线时代替加载占位）。 */
function needsOnline(text: string, testid: string): HTMLElement {
  const node = element('p', text, 'rounded-box bg-base-200 px-4 py-3 text-sm text-base-content/70');
  node.dataset['testid'] = testid;
  return node;
}

/**
 * 做不了时保留、可聚焦的入口（写法同变更请求页的 `gatedButton()`）：`aria-disabled`，原因写在入口下方并经 `aria-describedby` 读出，
 * 原因码记在 `data-disabled-reason`，点击不执行。可以做时就是普通按钮。
 */
function gated(
  text: string,
  action: () => void | Promise<unknown>,
  gate: { readonly code: string; readonly reason: string; readonly id: string } | null,
  options: ButtonOptions & { readonly testid: string }
): HTMLElement[] {
  const node = button(text, () => (gate ? undefined : action()), false, options);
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

/** 「加载更早的版本」：离线时保留、可聚焦，写明需要联网。 */
function loadEarlier(page: HistoryPage): HTMLElement {
  const { controller, perform, position } = page;
  const offline = controller.online ? null : { code: 'offline', reason: '需要联网', id: 'history-earlier-reason' };
  const wrap = element('div', '', 'flex flex-col items-start gap-1');
  wrap.append(
    ...gated('加载更早的版本', () => perform(() => controller.loadEarlierCommits(position)), offline, {
      tone: 'ghost',
      size: 'xs',
      testid: 'history-earlier'
    })
  );
  return wrap;
}

/** 本机主干头在已加载的主干版本里的位置：其上的行尚未拉取；不在已加载的行里时全部尚未拉取（主干头更早），没记下时都按已拉取。 */
function pulledFrom(controller: CollaborationController, commits: readonly CommitSummary[], hasEarlier: boolean) {
  const local = controller.localMainHead();
  if (local === null) return 0;
  const index = commits.findIndex(commit => commit.id === local);
  if (index >= 0) return index;
  return local === controller.snapshot?.root || hasEarlier ? commits.length : 0;
}

/** 版本列表：每行一个版本。 */
function versionList(page: HistoryPage): HTMLElement {
  const { controller, history, position, state, location } = page;
  const list = element('ul', '', 'divide-y divide-base-300 rounded-box border border-base-300');
  list.setAttribute('aria-label', tx('版本列表'));
  if (!history.commits.length) {
    const empty = 'taskId' in position ? '这条分支还没有已推送的版本' : '还没有任何合并';
    list.append(element('li', empty, 'px-4 py-6 text-center text-sm text-base-content/70'));
    return list;
  }
  const facts = controller.versionFacts(history.commits);
  const onTrunk = !('taskId' in position);
  const firstPulled = onTrunk ? pulledFrom(controller, history.commits, history.hasEarlier) : 0;
  history.commits.forEach((commit, index) => {
    const target = location.version === commit.id;
    const located = target && state.located !== commit.id;
    const row = versionRow(controller, page.disclosures, commit, {
      kind: onTrunk ? 'merge' : 'branch',
      pulled: index >= firstPulled,
      fact: facts.get(commit.id),
      // 主干沿用升级前的展开键（重绘之间的展开状态与焦点按它恢复）
      key: location.branch ? `branch-commit:${location.branch}` : 'shared-commit',
      open: located,
      lead: selectBox(page, commit),
      actions: label => rowActions(page, commit, label, { index, firstPulled })
    });
    // 地址指向的那一行一直带标记（重绘之间保留）；滚动与聚焦只做一次
    if (target) row.dataset['located'] = 'true';
    if (located) locate(state, row, commit.id);
    list.append(row);
  });
  return list;
}

/**
 * 按地址定位到一行（「在历史页查看」）：只定位一次，展开它、滚动到它并把焦点放在它的摘要上。展开等这一次重绘与展开状态恢复做完再做
 * （挂载层恢复时按上一次重绘前的状态把这一行收起），之后的重绘按记下的展开状态保持展开。
 */
function locate(state: PageState, row: HTMLElement, id: string): void {
  state.located = id;
  queueMicrotask(() => {
    const details = row.querySelector<HTMLDetailsElement>(':scope > details');
    if (details) details.open = true;
    row.scrollIntoView({ block: 'center' });
    row.querySelector<HTMLElement>('summary')?.focus();
  });
}

/** 历史行用到的控制器成员（ADMIN-US-258）：历史页与「我的修改」页的历史页签共用。 */
export type HistoryRowSource = Pick<
  CollaborationController,
  'snapshot' | 'user' | 'online' | 'commitContent' | 'loadedCommitContent' | 'schema'
>;

/** 历史行的可选部分（ADMIN-US-258）：勾选框、展开后的动作与展开状态的键由所在页面决定。 */
export interface VersionRowOptions {
  /** 主干上的合并版本，或分支上的版本 */
  readonly kind: 'merge' | 'branch';
  /** 此设备已拉取（分支上的版本恒为 true） */
  readonly pulled: boolean;
  /** 改了几条记录、来自哪条分支 */
  readonly fact?: VersionFact;
  /** 展开状态的键前缀（同一版本在不同位置各自展开） */
  readonly key: string;
  /** 不论展开状态都生成并展开（按地址定位的那一行） */
  readonly open?: boolean;
  /** 行首（历史页的勾选框） */
  readonly lead?: HTMLElement;
  /** 展开后的动作 */
  readonly actions?: (label: VersionLabel) => HTMLElement[];
}

/**
 * 一个版本一行（`history-row`，ADMIN-US-258），历史页与「我的修改」页的历史页签共用：摘要写明说明、合并人或作者、来自哪条分支、时间、改了
 * 几条记录与是否尚未拉取；展开后才生成内容——逐字段的改前与改后，以及可再展开的只读完整数据。离线时只显示本次已读到的内容。
 *
 * @param controller - 控制器
 * @param disclosures - 展开状态
 * @param commit - 版本
 * @param options - 种类、拉取状态、两项、键与动作
 * @returns 列表项
 */
export function versionRow(
  controller: HistoryRowSource,
  disclosures: Disclosures,
  commit: CommitSummary,
  options: VersionRowOptions
): HTMLElement {
  const label = versionLabel(commit, controller.snapshot?.members ?? [], controller.user);
  const row = element('li', '', 'flex items-start gap-2 px-2');
  row.dataset['testid'] = 'history-row';
  row.dataset['versionId'] = commit.id;
  row.dataset['pulled'] = String(options.pulled);
  row.dataset['kind'] = options.kind;
  if (options.lead) row.append(options.lead);
  const key = `${options.key}:${commit.id}`;
  const lazy = lazyDetails(key, disclosures);
  const { details } = lazy;
  const open = lazy.open || options.open === true;
  details.open = open;
  details.className = 'group/commit min-w-0 flex-1';
  details.dataset['commitId'] = commit.id;
  details.append(rowSummary(controller, commit, label, options));
  if (open) details.append(rowBody(controller, disclosures, commit, key, options.actions?.(label) ?? []));
  row.append(details);
  return row;
}

/** 行摘要：说明、人物、来源、时间、记录数、尚未拉取的标记与短标识。 */
function rowSummary(
  controller: HistoryRowSource,
  commit: CommitSummary,
  label: VersionLabel,
  options: VersionRowOptions
): HTMLElement {
  const summary = element(
    'summary',
    '',
    'flex cursor-pointer list-none items-center gap-3 px-2 py-3 text-sm hover:bg-base-200/60'
  );
  const text = element('div', '', 'min-w-0 flex-1 space-y-0.5');
  const title = versionTitle(label);
  title.className = 'block truncate font-medium';
  const meta = element('p', '', 'flex flex-wrap items-center gap-x-2 text-xs text-base-content/70');
  meta.append(element('span', tx('{v0}：{v1}', { v0: label.role, v1: label.person }), '', true));
  const origin = options.fact?.origin;
  if (origin) meta.append(originText(origin));
  meta.append(timeElement(commit.createdAt));
  const records = options.fact?.records;
  if (records !== undefined) {
    const count = element('span', tx('改了 {v0} 条记录', { v0: records }), '', true);
    count.dataset['testid'] = 'history-records';
    meta.append(count);
  }
  if (!options.pulled) {
    const mark = badge('尚未拉取到此设备', 'warning');
    mark.dataset['testid'] = 'history-not-pulled';
    meta.append(mark);
  }
  text.append(title, meta);
  summary.append(
    icon('chevron-down', 'size-4 -rotate-90 transition group-open/commit:rotate-0'),
    // 图标按版本说明的同一判定（压缩合并版本的种类是 normal，按合并预览认出）
    icon(label.merged ? 'git-merge' : 'git-commit-horizontal', 'size-4 text-base-content/70'),
    text,
    code(shortId(commit.id), commit.id)
  );
  return summary;
}

/** 「来自分支「X」」：分支读不到时写变更请求的标题。 */
function originText(origin: VersionOrigin): HTMLElement {
  const node =
    origin.branch === null ?
      element('span', tx('来自变更请求「{v0}」', { v0: origin.title }), '', true)
    : element('span', tx('来自分支「{v0}」', { v0: origin.branch }), '', true);
  node.dataset['testid'] = 'history-origin';
  return node;
}

/** 展开后的内容：这个版本的改动、只读的完整数据与动作；离线且没读过时写明需要联网。 */
function rowBody(
  controller: HistoryRowSource,
  disclosures: Disclosures,
  commit: CommitSummary,
  key: string,
  actions: readonly HTMLElement[]
): HTMLElement {
  const body = element('div', '', 'space-y-3 px-2 pb-4');
  const content = controller.online ? controller.commitContent(commit.id) : controller.loadedCommitContent(commit.id);
  const schema = controller.schema();
  if (content && schema) {
    const full = lazyDetails(`${key}:full`, disclosures);
    full.details.className = 'rounded-box border border-base-300';
    const label = element('summary', '查看这个版本的完整数据', 'cursor-pointer px-3 py-2 text-sm font-medium');
    label.dataset['testid'] = 'history-full-data';
    full.details.append(label);
    if (full.open) full.details.append(readOnlyRecords(content.records, schema));
    body.append(
      element('h4', '这个版本的改动', 'text-sm font-semibold'),
      changeTable(content.changes, schema, content.records, { key, columns: ['改前', '改后'] }),
      full.details
    );
  } else if (!controller.online) body.append(needsOnline('需要联网才能读取这个版本的改动', 'history-needs-online'));
  else body.append(loading());
  if (actions.length) {
    const bar = element('div', '', 'flex flex-wrap items-start gap-2');
    bar.append(...actions);
    body.append(bar);
  }
  return body;
}

/** 行首的勾选框（`history-select`）：同一列表里至多勾两个；已勾两个时其余停用（保留焦点，读出原因）。 */
function selectBox(page: HistoryPage, commit: CommitSummary): HTMLElement {
  const { state } = page;
  const box = element('input', '', 'checkbox checkbox-sm mt-3.5');
  box.type = 'checkbox';
  box.dataset['testid'] = 'history-select';
  box.dataset['versionId'] = commit.id;
  const label = versionLabel(commit, page.controller.snapshot?.members ?? [], page.controller.user);
  box.setAttribute('aria-label', tx('选择「{v0}」用于对比', { v0: label.text }));
  box.checked = state.selected.includes(commit.id);
  box.setAttribute('aria-describedby', 'history-compare-count');
  box.addEventListener('click', event => {
    if (box.getAttribute('aria-disabled') === 'true') event.preventDefault();
  });
  box.addEventListener('change', () => {
    state.selected = box.checked ? [...state.selected, commit.id] : state.selected.filter(id => id !== commit.id);
    refreshSelection(page, box.closest('section'));
  });
  syncBox(state, box);
  return box;
}

/** 已勾两个时其余的勾选框停用。 */
function syncBox(state: PageState, box: HTMLInputElement): void {
  const full = state.selected.length >= 2 && !box.checked;
  if (full) box.setAttribute('aria-disabled', 'true');
  else box.removeAttribute('aria-disabled');
}

/** 勾选变化后就地更新勾选数、对比入口与其余勾选框（不整页重绘，焦点留在勾选框上）。 */
function refreshSelection(page: HistoryPage, host: Element | null): void {
  if (!host) return;
  for (const box of host.querySelectorAll<HTMLInputElement>('[data-testid="history-select"]')) syncBox(page.state, box);
  host.querySelector('[data-testid="history-compare-bar"]')?.replaceWith(compareBar(page));
}

/** 对比一段：勾选数与「对比」入口，以及对比结果。 */
function compareArea(page: HistoryPage): HTMLElement[] {
  const result = page.state.compared;
  return result ? [compareBar(page), compareResult(page, result)] : [compareBar(page)];
}

/** 勾选数（读屏读出）与「对比」入口：不是正好两个、或离线时停用并写明原因。 */
function compareBar(page: HistoryPage): HTMLElement {
  const { controller, state } = page;
  const bar = element('div', '', 'flex flex-wrap items-center gap-3');
  bar.dataset['testid'] = 'history-compare-bar';
  const count = element(
    'p',
    state.selected.length >= 2 ?
      tx('已选 {v0} 个版本：取消一个才能另选', { v0: state.selected.length })
    : tx('已选 {v0} 个版本：选两个版本对比', { v0: state.selected.length }),
    'text-sm text-base-content/70',
    true
  );
  count.id = 'history-compare-count';
  count.dataset['testid'] = 'history-compare-count';
  count.setAttribute('aria-live', 'polite');
  const gate =
    state.selected.length !== 2 ? { code: 'select-two', reason: '先选两个版本', id: 'history-compare-reason' }
    : !controller.online ? { code: 'offline', reason: '需要联网', id: 'history-compare-reason' }
    : null;
  bar.append(
    count,
    ...gated('对比', () => page.perform(() => compare(page)), gate, { icon: 'git-compare', testid: 'history-compare' })
  );
  return bar;
}

/** 对比两个勾选的版本：按在列表里的位置定较早与较晚，勾选顺序不影响方向；超过上限时写明原因，不显示部分结果。 */
async function compare(page: HistoryPage): Promise<void> {
  const { controller, history, state, position } = page;
  const [newer, older] = history.commits.filter(commit => state.selected.includes(commit.id));
  if (!newer || !older) return;
  try {
    const diff = await controller.compareVersions(position, older.id, newer.id);
    state.compared = { older, newer, diff };
  } catch (error) {
    const limit = (error as { code?: unknown }).code === 'limit';
    state.compared = {
      older,
      newer,
      error: limit ? '两个版本之间的差异超过上限：请选更近的两个版本' : readableError(error).message
    };
  }
  controller.changed();
  queueMicrotask(() => document.querySelector<HTMLElement>('[data-testid="history-compare-result"] h3')?.focus());
}

/** 对比结果（`history-compare-result`）：写明较早与较晚的版本，下面是净差异表；失败时只写原因。 */
function compareResult(page: HistoryPage, result: Compared): HTMLElement {
  const { controller } = page;
  const node = element('section', '', 'space-y-3 rounded-box border border-base-300 p-4');
  node.dataset['testid'] = 'history-compare-result';
  const heading = element('h3', '两个版本的对比', 'text-sm font-semibold');
  heading.tabIndex = -1;
  const members = controller.snapshot?.members ?? [];
  const older = versionLabel(result.older, members, controller.user);
  const newer = versionLabel(result.newer, members, controller.user);
  const sides = element('dl', '', 'grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm');
  const side = (term: string, label: VersionLabel, commit: CommitSummary, testid: string) => {
    const value = element('dd', '', 'min-w-0 break-all');
    value.dataset['testid'] = testid;
    value.dataset['versionId'] = commit.id;
    value.append(versionTitle(label), element('span', ' · ', '', true), timeElement(commit.createdAt));
    sides.append(element('dt', term, 'text-base-content/70'), value);
  };
  side('较早的版本', older, result.older, 'history-compare-older');
  side('较晚的版本', newer, result.newer, 'history-compare-newer');
  const close = button('关闭对比', () => clearCompare(page), false, { tone: 'ghost', size: 'xs', icon: 'x' });
  node.append(heading, sides);
  const schema = controller.schema();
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

function clearCompare(page: HistoryPage): void {
  page.state.compared = null;
  page.controller.changed();
}

/** 一行展开后的动作：查看来源分支、查看变更请求与恢复入口（只在历史页）。 */
function rowActions(
  page: HistoryPage,
  commit: CommitSummary,
  label: VersionLabel,
  at: { readonly index: number; readonly firstPulled: number }
): HTMLElement[] {
  const { controller, perform, options } = page;
  const actions: HTMLElement[] = [];
  const origin = controller.versionFacts([commit]).get(commit.id)?.origin;
  if (origin && origin.branch !== null)
    actions.push(
      button(
        tx('查看分支「{v0}」的版本', { v0: origin.branch }),
        () => options.navigate(historyPath({ branch: origin.taskId })),
        false,
        { icon: 'git-branch', literal: true, testid: 'history-origin-branch' }
      )
    );
  const candidateId = commit.candidateId;
  if (candidateId !== undefined)
    actions.push(
      button(
        '查看变更请求',
        () => perform(async () => options.openChangeRequest(await controller.changeRequestOf(candidateId))),
        false,
        { icon: 'git-pull-request' }
      )
    );
  // 恢复到此版本：查功能权限表（ADMIN-US-242），没有编辑权时隐藏
  if (controller.feature('restore-version').state === 'available')
    actions.push(...restoreEntry(page, commit, label, at));
  return actions;
}

/** 恢复入口为什么停用（ADMIN-US-258 AC#2、AC#5）：分支上的版本、尚未拉取、此设备主干的最新版本；可以恢复时为 null。 */
function restoreGate(
  page: HistoryPage,
  commit: CommitSummary,
  at: { readonly index: number; readonly firstPulled: number }
) {
  const id = `history-restore-reason-${commit.id}`;
  if ('taskId' in page.position)
    return { code: 'branch-version', reason: '分支上的版本不能恢复：只能恢复到主干上的版本', id };
  if (at.index < at.firstPulled) return { code: 'not-pulled', reason: '这个版本尚未拉取到此设备：先拉取再恢复', id };
  if (commit.id === page.controller.localMainHead())
    return { code: 'latest', reason: '这就是此设备主干的最新版本，没有需要恢复的改动', id };
  return null;
}

/** 恢复入口（`history-restore`）：可以恢复时打开确认框；尚未拉取时另给拉取入口。 */
function restoreEntry(
  page: HistoryPage,
  commit: CommitSummary,
  label: VersionLabel,
  at: { readonly index: number; readonly firstPulled: number }
): HTMLElement[] {
  const gate = restoreGate(page, commit, at);
  const entry = gated('恢复到此版本', () => confirmRestore(page, commit, label, at), gate, {
    icon: 'undo-2',
    testid: 'history-restore'
  });
  const pull = page.options.pull;
  if (gate?.code === 'not-pulled' && pull)
    entry.push(
      button('拉取', () => page.perform(pull), false, {
        icon: 'cloud-download',
        tone: 'primary',
        testid: 'history-pull'
      })
    );
  const wrap = element('div', '', 'flex flex-col items-start gap-1');
  wrap.append(...entry);
  return [wrap];
}

/**
 * 恢复的确认框（`history-restore-confirm`，ADMIN-US-258 AC#4）：写明会新建一条分支（名称是「恢复到」加这一行的标题）、会撤销这个版本之后
 * 几个已拉取的版本带来的改动、不改动主干与当前分支、不会自动推送；此设备的主干落后云端时另写落后的版本数并给出先拉取的入口（仍可继续，
 * 恢复以此设备的主干为准）。取消零变化；被未保存的输入拦下时焦点回到那张表单。
 */
function confirmRestore(
  page: HistoryPage,
  commit: CommitSummary,
  label: VersionLabel,
  at: { readonly index: number; readonly firstPulled: number }
): void {
  const { controller, perform, options } = page;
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
    tx('会新建一条分支「{v0}」，数据恢复成这个版本时的样子', { v0: tx('恢复到 {v0}', { v0: label.text }) }),
    'history-restore-name'
  );
  line(tx('会撤销这个版本之后 {v0} 个版本带来的改动', { v0: at.index - at.firstPulled }), 'history-restore-undo');
  line(tx('不改动主干与当前分支，历史一行不少'), 'history-restore-keep');
  line(tx('不会自动推送：恢复出的修改推送并合并后才进入主干'), 'history-restore-push');
  box.append(facts);
  const pull = options.pull;
  if (at.firstPulled > 0) {
    const behind = element('div', '', 'space-y-2');
    behind.append(
      element('p', tx('此设备的主干落后云端 {v0} 个版本：恢复以此设备的主干为准', { v0: at.firstPulled }), '', true)
    );
    if (pull)
      behind.append(
        button(
          '先拉取',
          () => {
            close();
            return perform(pull);
          },
          false,
          { icon: 'cloud-download', size: 'xs', testid: 'history-restore-pull' }
        )
      );
    const note = alert(behind, 'warning');
    note.dataset['testid'] = 'history-restore-behind';
    box.append(note);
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
      return perform(() => restore(controller, commit, label, options));
    },
    false,
    { tone: 'primary', icon: 'undo-2', testid: 'history-restore-accept' }
  );
  box.append(modalActions(cancel, accept));
  dialog.addEventListener('cancel', () => opener?.focus());
  dialog.showModal();
}

/** 确认之后恢复：被未保存的输入拦下时焦点回到那张表单（AC#6）。 */
async function restore(
  controller: CollaborationController,
  commit: CommitSummary,
  label: VersionLabel,
  options: HistoryViewOptions
): Promise<void> {
  try {
    await controller.restoreVersion(commit.id, label.text, options.unpushed?.() ?? 0);
  } catch (error) {
    if ((error as { code?: unknown }).code === 'unsaved') queueMicrotask(focusOpenForm);
    throw error;
  }
}

/** 审计详情的一行摘要：取最能说明这次操作的几个字段（名称、标题、邮箱、状态、决定、理由），其余在展开的原文里。 */
function auditSummary(event: Audit): string {
  const keys = ['name', 'title', 'email', 'status', 'decision', 'reason'];
  const result = event.details['result'];
  const nested = typeof result === 'object' && result !== null ? (result as Record<string, unknown>) : {};
  const values = { ...nested, ...event.details };
  return keys
    .filter(key => typeof values[key] === 'string' && values[key] !== '')
    .map(key => String(values[key]))
    .join(' · ');
}

/**
 * 审计日志：标题显示事件总数；展开后才读取最近一窗事件并列成表（读到之前显示占位），还有更早的事件时提供加载入口。
 * 操作者显示成员邮箱，动作显示中文名，详情原文可以逐条展开。
 */
function auditTimeline(controller: CollaborationController, perform: Perform, disclosures: Disclosures) {
  const data = controller.snapshot!;
  const { details, open } = lazyDetails('audit', disclosures);
  details.className = 'group/audit rounded-box border border-base-300 bg-base-100';
  const summary = element(
    'summary',
    '',
    'flex cursor-pointer list-none items-center gap-3 px-4 py-3 text-sm font-medium hover:bg-base-200/60 sm:px-5'
  );
  summary.append(
    icon('chevron-down', 'size-4 -rotate-90 transition group-open/audit:rotate-0'),
    icon('list-checks', 'size-4'),
    element('span', '审计日志', 'font-semibold'),
    element('span', tx('{v0} 条审计事件', { v0: data.auditCount }), 'text-base-content/70', true)
  );
  details.append(summary);
  if (!open) return details;
  const body = element('div', '', 'space-y-3 px-4 pb-4 sm:px-5');
  const events = controller.auditEvents();
  if (!events) {
    body.append(loading());
    details.append(body);
    return details;
  }
  if (controller.hasEarlierAudit())
    body.append(
      button('加载更早的审计事件', () => perform(() => controller.loadEarlierAudit()), false, {
        tone: 'ghost',
        size: 'xs'
      })
    );
  const frame = element('div', '', 'overflow-x-auto rounded-box border border-base-300');
  const table = element('table', '', 'table table-sm');
  const head = element('thead');
  const header = element('tr');
  ['时间', '操作者', '动作', '详情'].forEach(label => header.append(element('th', label)));
  head.append(header);
  const rows = element('tbody');
  for (const event of events) {
    const row = element('tr');
    row.dataset['auditId'] = event.id;
    const at = element('td', '', 'whitespace-nowrap');
    at.append(timeElement(event.at));
    const raw = element('details');
    raw.append(
      element('summary', auditSummary(event) || tx('查看原文'), 'cursor-pointer break-all', true),
      element(
        'pre',
        JSON.stringify(event.details, null, 2),
        'mt-2 max-w-xl overflow-auto rounded-field bg-base-200 p-2 text-xs',
        true
      )
    );
    const detail = element('td');
    detail.append(raw);
    row.append(
      at,
      element('td', personName(data.members, event.actorId, controller.user), 'break-all'),
      element('td', tx(auditLabel(event.action)), 'whitespace-nowrap'),
      detail
    );
    rows.append(row);
  }
  table.append(head, rows);
  frame.append(table);
  body.append(frame);
  details.append(body);
  return details;
}
