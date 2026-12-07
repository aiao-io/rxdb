/**
 * 「分支」页（ADMIN-US-253，`/branches`）：协作包里的一份原生 DOM，约定同 `mountMyChanges()`——自己订阅数据来源、自己重绘，返回卸载函数；
 * 三端由同一个工作台宿主挂它（路由清单的 `branches` 段），不各写一份。
 *
 * @remarks
 * 两个分区（`branches-mine`、`branches-archived`），每行 `branch-row` 带 `data-branch-id`、`data-branch-state` 与 `data-current`，列为名称、
 * 状态、未推送项数、领先与落后、最近推送、关联的变更请求；数字的可访问名称带单位，超过 100 写「100+」。行内动作 `branch-row-<动作>`：停用的
 * 保留、可聚焦，`aria-disabled` 加读得出的原因与出路（`aria-description`）。改名与删除各有一个对话框：改名写明空白与重名的原因、名称不变；
 * 删除写明分支名、将丢失的未推送项数、已登记分支云端的版本会保留与删除后不能撤销，取消零变化。
 *
 * 团队分支（ADMIN-US-254）：第三个分区 `branches-team` 列出同事已推送、审核中的分支，行多一列所有者（`data-owner-id`），只读——查看改动，
 * 待我接收时有接收与拒绝；离线时写明需要联网才能刷新，本次会话读到过的行保留并标明读取时间。「已归档」分区带「我的 / 全部成员」筛选
 * （`branches-archived-filter`），切到全部成员时同事的已归档、已合并、已被接替的分支只读列出。待接收的移交在行上标 `data-transfer-pending`
 * （`outgoing` 我发起、`incoming` 待我接收）。移交对话框见 `branch-transfer.ts`。
 */
import { CollaborationError } from '../model.js';
import { branchChangesPanel } from './branch-changes.js';
import {
  aheadLabel,
  behindLabel,
  countText,
  type BranchRow,
  type BranchRowAction,
  type BranchRowEntry,
  type BranchRowState
} from './branch-list.js';
import type { BranchesSource } from './branch-management.js';
import { transferDialog } from './branch-transfer.js';
import { alert, button, element, input, modal, modalActions, userElement, withUserContent } from './elements.js';
import { dateTime } from './format.js';
import { tx, useTranslation, type Translate } from './translate.js';

/** 挂载分支页的选项。 */
export interface BranchesViewOptions {
  /** 数据与动作（生产里是 `BranchManagement`） */
  readonly source: BranchesSource;
  /** 执行一个动作：失败交给控制器统一提示（含结果不确定进需要处理）；不给时直接执行 */
  readonly perform?: (work: () => Promise<unknown>) => Promise<void>;
  /** 站内导航（查看改动、打开变更请求） */
  readonly navigate: (path: string) => void;
  /** 宿主提供的分支改动页入口。 */
  readonly openChanges?: (branchId: string) => void;
  readonly translate?: Translate;
  readonly subscribeLanguage?: (listener: () => void) => () => void;
}

/** 状态词（颜色只作辅助，状态一律写出来）。 */
export const branchStateLabels: Readonly<Record<BranchRowState, string>> = {
  local: '仅在此设备',
  pushed: '已推送',
  'in-review': '审核中',
  merged: '已合并',
  succeeded: '已被接替',
  archived: '已归档'
};

/** 行内动作的文字。 */
const actionLabels: Readonly<Record<BranchRowAction, string>> = {
  switch: '切换',
  rename: '改名…',
  archive: '归档',
  restore: '恢复',
  delete: '删除…',
  changes: '查看改动',
  transfer: '移交…',
  'transfer-cancel': '撤回移交',
  'transfer-accept': '接收',
  'transfer-decline': '拒绝'
};

/** 行内动作的 testid（功能权限表登记的入口按字面量写出，`space-features.spec.ts` 的登记完整性扫描据此找到它们）。 */
const actionTestids: Readonly<Record<BranchRowAction, string>> = {
  switch: 'branch-row-switch',
  rename: 'branch-row-rename',
  archive: 'branch-row-archive',
  restore: 'branch-row-restore',
  delete: 'branch-row-delete',
  changes: 'branch-row-changes',
  transfer: 'branch-row-transfer',
  'transfer-cancel': 'branch-row-transfer-cancel',
  'transfer-accept': 'branch-row-transfer-accept',
  'transfer-decline': 'branch-row-transfer-decline'
};

/** 已归档分区的筛选（ADMIN-US-254）：只看我的，或全部成员。 */
type ArchivedFilter = 'mine' | 'all';

/** 变更请求状态的说法。 */
const requestLabels: Readonly<Record<'draft' | 'review' | 'closed' | 'merged', string>> = {
  draft: '未送审',
  review: '审核中',
  closed: '已撤回',
  merged: '已合并'
};

/**
 * 挂载分支页。
 *
 * @param host - 容器元素
 * @param options - 数据来源、导航与翻译
 * @returns 卸载函数
 */
export function mountBranches(host: HTMLElement, options: BranchesViewOptions): () => void {
  useTranslation(options.translate);
  const { source } = options;
  const perform = options.perform ?? (async (work: () => Promise<unknown>) => void (await work()));
  let disposed = false;
  let archivedFilter: ArchivedFilter = 'mine';
  const render = () => {
    if (disposed) return;
    const focused = focusKey(host);
    const rows = source.rows();
    const page = element('div', '', 'flex flex-col gap-6');
    page.dataset['testid'] = 'branches-page';
    const archived = archivedFilter === 'all' ? [...rows.archived, ...rows.teamArchived] : rows.archived;
    page.append(
      element('h1', '分支', 'text-xl font-semibold'),
      partition('branches-mine', '我的分支', '还没有分支', rows.mine),
      partition('branches-team', '团队分支', '同事还没有已推送的分支', rows.team, teamNote()),
      partition('branches-archived', '已归档', '没有已归档的分支', archived, archivedFilterNode())
    );
    host.replaceChildren(page);
    if (focused) host.querySelector<HTMLElement>(focused)?.focus();
  };
  function partition(
    testid: string,
    title: string,
    empty: string,
    rows: readonly BranchRow[],
    extra: HTMLElement | null = null
  ): HTMLElement {
    const node = element('section', '', 'flex flex-col gap-2');
    node.dataset['testid'] = testid;
    const heading = element('h2', title, 'text-base font-semibold');
    heading.id = `${testid}-title`;
    node.setAttribute('aria-labelledby', heading.id);
    const list = element('ul', '', 'flex flex-col divide-y divide-base-300 rounded-box border border-base-300');
    list.append(...rows.map(rowNode));
    node.append(heading);
    if (extra) node.append(extra);
    node.append(rows.length ? list : element('p', empty, 'text-sm text-base-content/70'));
    return node;
  }
  /**
   * 团队分支的离线说明（ADMIN-US-254 AC#3）：离线时写明需要联网才能刷新；本次会话读到过时另写读取时间，从未读到过只有这句说明。
   */
  function teamNote(): HTMLElement | null {
    if (source.online()) return null;
    const at = source.teamReadAt();
    const note = element(
      'p',
      at === null ?
        tx('需要联网才能刷新团队分支')
      : tx('需要联网才能刷新团队分支；下面是 {v0} 读到的', { v0: dateTime(new Date(at).toISOString()) }),
      'text-sm text-base-content/70',
      true
    );
    note.dataset['testid'] = 'branches-team-offline';
    note.setAttribute('role', 'note');
    return note;
  }
  /** 已归档分区的筛选（ADMIN-US-254 AC#1）：我的 / 全部成员。 */
  function archivedFilterNode(): HTMLElement {
    const group = element('div', '', 'join');
    group.dataset['testid'] = 'branches-archived-filter';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', tx('已归档的筛选'));
    const choices: [ArchivedFilter, string][] = [
      ['mine', '我的'],
      ['all', '全部成员']
    ];
    for (const [value, label] of choices) {
      const choice = button(
        label,
        () => {
          archivedFilter = value;
          render();
        },
        false,
        { tone: archivedFilter === value ? 'primary' : 'ghost', size: 'xs' }
      );
      choice.classList.add('join-item');
      choice.dataset['filter'] = value;
      choice.setAttribute('aria-pressed', String(archivedFilter === value));
      group.append(choice);
    }
    return group;
  }
  function rowNode(row: BranchRow): HTMLElement {
    const node = element('li', '', 'flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3');
    node.dataset['testid'] = 'branch-row';
    node.dataset['branchId'] = row.id;
    node.dataset['branchState'] = row.state;
    node.dataset['current'] = String(row.current);
    node.dataset['ownerId'] = row.ownerId;
    if (row.transferPending) node.dataset['transferPending'] = row.transferPending;
    node.append(nameCell(row), ...facts(row));
    const actions = element('div', '', 'ms-auto flex flex-wrap gap-1');
    actions.append(...row.actions.map(entry => actionButton(row, entry)));
    node.append(actions);
    return node;
  }
  function actionButton(row: BranchRow, entry: BranchRowEntry): HTMLElement {
    const node = button(actionLabels[entry.action], () => run(row, entry.action), false, {
      tone: entry.action === 'delete' ? 'danger' : 'ghost',
      size: 'xs',
      testid: actionTestids[entry.action]
    });
    node.dataset['action'] = entry.action;
    if (!entry.blocked) return node;
    // 停用但保留焦点：读屏读出原因与出路，点击不执行（ADMIN-US-227 的保留焦点的停用写法）
    const reason = tx(entry.blocked);
    const blocked = node.cloneNode(true) as HTMLButtonElement;
    blocked.setAttribute('aria-disabled', 'true');
    blocked.setAttribute('aria-description', reason);
    blocked.title = reason;
    blocked.classList.add('btn-disabled');
    return blocked;
  }
  function run(row: BranchRow, action: BranchRowAction): Promise<void> | void {
    if (action === 'rename') return renameDialog(row);
    if (action === 'delete') return deleteDialog(row);
    if (action === 'changes' && options.openChanges) return options.openChanges(row.id);
    // 查看改动：同事的分支在面板里只读查看（ADMIN-US-254 AC#1），我的分支去历史页（ADMIN-US-253）
    if (action === 'changes' && (row.partition === 'team' || row.partition === 'team-archived'))
      return perform(async () => branchChangesPanel(source.changes(row)));
    if (action === 'changes') return options.navigate(source.changesPath(row));
    if (action === 'transfer')
      return transferDialog({
        row,
        recipients: source.recipients(row),
        confirm: toId => perform(() => source.transfer(row, toId))
      });
    return perform(() => direct[action](row));
  }
  const direct: Readonly<
    Record<
      'switch' | 'archive' | 'restore' | 'transfer-cancel' | 'transfer-accept' | 'transfer-decline',
      (row: BranchRow) => Promise<void>
    >
  > = {
    switch: row => source.switchTo(row),
    archive: row => source.archive(row),
    restore: row => source.restore(row),
    'transfer-cancel': row => source.cancelTransfer(row),
    'transfer-accept': row => source.answerTransfer(row, true),
    'transfer-decline': row => source.answerTransfer(row, false)
  };
  function renameDialog(row: BranchRow): void {
    const { dialog, box, close } = modal('改名', { icon: 'git-branch' });
    dialog.dataset['testid'] = 'branch-row-dialog';
    const name = input('分支名称', row.name);
    const problem = element('div');
    const save = button('保存名称', () => submit(), false, { tone: 'primary' });
    save.dataset['action'] = 'save';
    box.append(name.wrapper, problem, modalActions(button('取消', close, false, { tone: 'ghost' }), save));
    async function submit(): Promise<void> {
      try {
        await source.rename(row, name.control.value);
        close();
      } catch (error) {
        // 空白与重名写在对话框里、名称不变；其余（结果不确定、被服务端拒绝）关掉对话框交给统一的失败提示
        if (error instanceof CollaborationError && (error.code === 'invalid' || error.code === 'conflict')) {
          problem.replaceChildren(alert(error.message, 'error'));
          return;
        }
        close();
        await perform(() => Promise.reject(error));
      }
    }
    dialog.showModal();
    name.control.focus();
  }
  function deleteDialog(row: BranchRow): void {
    const { dialog, box, close } = modal('删除分支', { icon: 'trash-2' });
    dialog.dataset['testid'] = 'branch-delete-confirm';
    const lines = [withUserContent('删除分支「{v0}」', { v0: row.name }, 'v0', 'font-medium')];
    if (row.unpushed) lines.push(element('span', tx('将丢失 {v0} 项未推送的修改', { v0: row.unpushed }), '', true));
    if (row.registered) lines.push(element('span', '云端已有的版本会保留'));
    lines.push(element('span', '删除后不能撤销'));
    const body = element('div', '', 'flex flex-col gap-1 text-sm');
    for (const line of lines) {
      line.dataset['testid'] = 'branch-delete-line';
      body.append(line);
    }
    const accept = button(
      '删除',
      async () => {
        close();
        await perform(() => source.remove(row));
      },
      false,
      { tone: 'danger' }
    );
    accept.dataset['action'] = 'delete';
    const cancel = button('取消', close, false, { tone: 'ghost' });
    cancel.dataset['action'] = 'cancel';
    box.append(body, modalActions(cancel, accept));
    dialog.showModal();
    cancel.focus();
  }
  function nameCell(row: BranchRow): HTMLElement {
    const cell = element('div', '', 'flex min-w-48 flex-col');
    const title = element('span', '', 'flex items-center gap-2 font-medium');
    title.append(userElement('span', row.name, 'truncate'));
    if (row.current) {
      const mark = element('span', '当前所在', 'badge badge-sm badge-primary');
      mark.dataset['testid'] = 'branch-row-current';
      title.append(mark);
    }
    const state = element('span', branchStateLabels[row.state], 'text-xs text-base-content/70');
    state.dataset['testid'] = 'branch-row-state';
    cell.append(title, state, ...handoverNotes(row));
    const pending = pendingNote(row);
    if (pending) cell.append(pending);
    return cell;
  }
  /**
   * 我的分支行上移交来的标注（ADMIN-US-254 AC#4，同分支菜单）：移交自谁（`branch-row-transferred-from`），此设备还没有它时「未取回」
   * （`branch-row-unfetched`，切过去时先取回它的云端版本）。
   */
  function handoverNotes(row: BranchRow): HTMLElement[] {
    const notes: HTMLElement[] = [];
    if (row.transferredFrom) {
      const from = withUserContent(
        '移交自 {v0}',
        { v0: source.personName(row.transferredFrom) },
        'v0',
        'text-xs text-base-content/70'
      );
      from.dataset['testid'] = 'branch-row-transferred-from';
      notes.push(from);
    }
    if (row.registered && !row.fetched && row.partition === 'mine') {
      const unfetched = element('span', '未取回', 'text-xs text-base-content/70');
      unfetched.dataset['testid'] = 'branch-row-unfetched';
      notes.push(unfetched);
    }
    return notes;
  }
  /** 待接收的移交在行上的说明（ADMIN-US-254 AC#4）：我发起的写「待某人接收」，待我接收的写「待你接收」。 */
  function pendingNote(row: BranchRow): HTMLElement | null {
    if (!row.transferPending || !row.transferTo) return null;
    const node =
      row.transferPending === 'incoming' ?
        element('span', '待你接收', 'text-xs font-medium')
      : withUserContent('待 {v0} 接收', { v0: source.personName(row.transferTo) }, 'v0', 'text-xs font-medium');
    node.dataset['testid'] = 'branch-row-transfer-state';
    return node;
  }
  /** 同事分支的所有者一列（ADMIN-US-254 AC#1）：成员显示邮箱，已离开的成员写明。 */
  function ownerCell(row: BranchRow): HTMLElement {
    const node = withUserContent(
      '所有者：{v0}',
      { v0: source.personName(row.ownerId) },
      'v0',
      'text-sm whitespace-nowrap'
    );
    node.dataset['testid'] = 'branch-row-owner';
    return node;
  }
  function facts(row: BranchRow): HTMLElement[] {
    const team = row.partition === 'team' || row.partition === 'team-archived';
    const cells = [
      team ?
        ownerCell(row)
      : fact(
          'branch-row-unpushed',
          tx('未推送 {v0}', { v0: row.unpushed }),
          tx('未推送 {v0} 条记录', { v0: row.unpushed })
        )
    ];
    if (row.ahead !== null)
      cells.push(fact('branch-row-ahead', tx('领先 {v0}', { v0: countText(row.ahead) }), aheadLabel(row.ahead)));
    if (row.behind !== null)
      cells.push(fact('branch-row-behind', tx('落后 {v0}', { v0: countText(row.behind) }), behindLabel(row.behind)));
    if (row.pushedAt) {
      const at = dateTime(row.pushedAt);
      cells.push(fact('branch-row-pushed-at', tx('最近推送 {v0}', { v0: at }), tx('最近推送 {v0}', { v0: at })));
    }
    const request = requestCell(row);
    if (request) cells.push(request);
    return cells;
  }
  function requestCell(row: BranchRow): HTMLElement | null {
    const path = source.requestPath(row);
    if (row.request && path) {
      const label = tx('变更请求：{v0}', { v0: tx(requestLabels[row.request.status]) });
      const link = button(label, () => options.navigate(path), false, {
        tone: 'ghost',
        size: 'xs',
        literal: true,
        testid: 'branch-row-request'
      });
      link.dataset['requestId'] = row.request.id;
      link.dataset['requestStatus'] = row.request.status;
      return link;
    }
    return row.unsubmitted ? fact('branch-row-request', tx('变更请求：{v0}', { v0: tx('未送审') }), '') : null;
  }
  const unsubscribe = source.subscribe(render);
  const unsubscribeLanguage = options.subscribeLanguage?.(render);
  render();
  void perform(() => source.refreshOverview());
  return () => {
    disposed = true;
    unsubscribe();
    unsubscribeLanguage?.();
    host.replaceChildren();
  };
}

/** 一个计数：页面上的短写（对读屏隐藏）与读屏读的带单位的完整说法（视觉隐藏）；没有完整说法时只有短写。 */
function fact(testid: string, text: string, label: string): HTMLElement {
  const node = element('span', '', 'text-sm whitespace-nowrap');
  node.dataset['testid'] = testid;
  const short = element('span', text, '', true);
  if (!label) {
    node.append(short);
    return node;
  }
  short.setAttribute('aria-hidden', 'true');
  node.append(short, element('span', label, 'sr-only', true));
  return node;
}

/** 重绘前焦点所在的行内动作：重绘之后把焦点还给同一行的同一个动作。 */
function focusKey(host: HTMLElement): string | null {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement) || !host.contains(active)) return null;
  const row = active.closest<HTMLElement>('[data-testid="branch-row"]');
  const action = active.dataset['action'];
  if (!row || !action) return null;
  return `[data-testid="branch-row"][data-branch-id="${CSS.escape(row.dataset['branchId'] ?? '')}"] [data-action="${action}"]`;
}
