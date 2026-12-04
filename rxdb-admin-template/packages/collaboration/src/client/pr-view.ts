import {
  listedInStages,
  reassignment,
  reviewExclusion,
  reviewRevision,
  stageAssignment,
  stageWaiting,
  type Reassignment
} from '../approval.js';
import {
  CollaborationError,
  type BlockingRequest,
  type CandidateSummary,
  type Command,
  type Comment,
  type Permission,
  type PullRequest,
  type PullRequestDetail,
  type Records,
  type Resolution,
  type Review,
  type Task,
  type Thread
} from '../model.js';
import { previewState, type PreviewNow } from '../preview.js';
import { protectionOf } from '../protection.js';
import { mergeRecords } from '../records.js';
import { schemaModel, systemFieldOf } from '../schema.js';
import type { SpaceFeatureKey } from '../space-features.js';
import { draftKey, type DraftScope } from './conflict-plan.js';
import { openConflictDialog, type ConflictDialog, type ConflictPanelInput } from './conflict-view.js';
import type { CollaborationController } from './controller.js';
import { diffTable } from './diff-table.js';
import { lazyDetails, type Disclosures } from './disclosure.js';
import {
  alert,
  avatar,
  badge,
  button,
  checkbox,
  code,
  element,
  emptyState,
  input,
  loading,
  section,
  select,
  tabList,
  tabPanel,
  textarea,
  userElement,
  valueText,
  withUserContent,
  type BadgeTone,
  type ButtonOptions,
  type Perform
} from './elements.js';
import { personName, shortId, timeElement } from './format.js';
import { icon, type IconName } from './icons.js';
import { fieldText } from './labels.js';
import { readOnlyRecords, titleOf } from './records-view.js';
import { sendSubmit, submitStopped, type SubmitAgain, type SubmitOutcome } from './submit-command.js';
import { confirmSubmit } from './submit-dialog.js';
import type { SyncBranch } from './sync-workbench.js';
import { tx } from './translate.js';

/** PR 状态在界面上的写法：文字、徽标颜色与图标。 */
export const prStatus: Record<PullRequest['status'], { label: string; tone: BadgeTone; icon: IconName }> = {
  draft: { label: '未送审', tone: 'ghost', icon: 'git-pull-request-draft' },
  review: { label: '待审核', tone: 'primary', icon: 'git-pull-request' },
  closed: { label: '已关闭', tone: 'neutral', icon: 'git-pull-request-closed' },
  merged: { label: '已合并', tone: 'success', icon: 'git-merge' }
};

type DetailTab = 'discussion' | 'commits' | 'changes' | 'checks';
const tabLabels: Record<DetailTab, string> = {
  discussion: '讨论',
  commits: '版本',
  changes: '数据变更',
  checks: '检查'
};
const tabIcons: Record<DetailTab, IconName> = {
  discussion: 'message-square',
  commits: 'git-commit-horizontal',
  changes: 'file-diff',
  checks: 'list-checks'
};

/** 检查清单一项的状态：通过、需要处理、等待中。 */
type CheckState = 'ok' | 'bad' | 'pending';
/**
 * 有审核权但不合格的原因（ADMIN-US-242、ADMIN-US-263）：作者本人、不在任何审批阶段的名单内、在当前合并预览上手动填写过取值（只不能批准）。
 */
type ReviewIneligible = 'author' | 'not-assigned' | 'manual-value';
const checkIcons: Record<CheckState, { name: IconName; color: string }> = {
  ok: { name: 'circle-check', color: 'text-success' },
  bad: { name: 'circle-x', color: 'text-error' },
  pending: { name: 'circle-dot', color: 'text-warning' }
};

/**
 * 预览待刷新时调用者能做什么（ADMIN-US-262「预览待刷新与惰性重算」，契约 C04 修订第 ① 项）：`send` 可以触发重算——分支所有者与有合并权的
 * 成员，以及只有审核权、本机预判没有冲突的成员；`conflict` 只有审核权、本机预判有冲突，等分支所有者处理；`wait` 只有审核权、预判要的
 * 内容还没读到；`none` 三项权限都没有（只读成员等），等有权的人打开。
 */
type RefreshRight = 'send' | 'conflict' | 'wait' | 'none';

/**
 * 批准与合并停用的原因码（ADMIN-US-262 步骤三，AC#3、AC#4、AC#6）。退回修改与必须处理的讨论按分支拦截（步骤五，AC#13、AC#14）：在这一条上的
 * 是 `blockers`、`threads`，只在同一条分支的另一条变更请求上的是 `branch-blockers`、`branch-threads`，只在另存前的原分支（来源链）上的是
 * `origin-blockers`、`origin-threads`。来源链超过深度上限时是 `lineage-limit`（RV-01a239c809df74599b501219fa5b274d）。批准由服务端归入阶段
 * （ADMIN-US-263 步骤二）：本人合格的阶段的前置都还没完成时是 `stage-waiting`，写明在等哪几个阶段。
 */
type GateCode =
  | 'preview-stale'
  | 'conflicts'
  | 'checks'
  | 'stage-waiting'
  | 'lineage-limit'
  | 'blockers'
  | 'branch-blockers'
  | 'origin-blockers'
  | 'threads'
  | 'branch-threads'
  | 'origin-threads';
/** 停用原因的文案（中文原文）：写在入口下方，读屏经 `aria-describedby` 读出；与服务端拒绝时的说法相同。 */
const gateTexts: Readonly<Record<GateCode, string>> = {
  'preview-stale': '合并预览待刷新，刷新之后才能批准与合并',
  conflicts: '还有未解决的冲突',
  checks: '最终结果检查未通过',
  'stage-waiting': '在等「{v0}」完成，之后才能批准',
  'lineage-limit': '来源链过长（超过 100 层），无法合并',
  blockers: '存在未解除的退回修改',
  'branch-blockers': '这条分支上另一条变更请求的退回修改尚未解除',
  'origin-blockers': '另存前的原分支上还有未解除的退回修改',
  threads: '必须处理的讨论尚未解决',
  'branch-threads': '这条分支上另一条变更请求的必须处理讨论尚未解决',
  'origin-threads': '另存前的原分支上还有未解决的必须处理讨论'
};
/** 拦截项在哪（ADMIN-US-262 AC#13、AC#14）：这一条上、同一条分支的另一条上、另存前的原分支（来源链）上。 */
type BlockerPlace = 'here' | 'branch' | 'origin';
/** 拦截项所在的变更请求在哪：不是这一条时按详情里写明的所在分支分出同一条分支与来源链。 */
function placeOf(pr: PullRequest, requests: readonly BlockingRequest[], prId: string): BlockerPlace {
  if (prId === pr.id) return 'here';
  return requests.some(request => request.id === prId && request.taskId === pr.taskId) ? 'branch' : 'origin';
}
/** 冲突的出路（AC#3）：分支所有者更新分支，或分支所有者、有合并权的成员在合并预览里逐项选择。 */
const conflictOutlet = '分支所有者更新分支，或由分支所有者、有合并权的成员在「数据变更」里逐项选择处理方式';
/** 检查不通过的出路（AC#3）：分支所有者修改后再推送。 */
const checkOutlet = '分支所有者到实体页修改、推送后重新生成合并预览';
/** 检查项落在某处冲突的选择上时的出路（ADMIN-US-255 AC#7）：重新处理那一处冲突。 */
const resolutionOutlet = '分支所有者或有合并权的成员重新处理这处冲突，按所选重新生成合并预览';

/**
 * 「数据 PR」分区：左侧是 PR 列表（新的在上，标题 + 状态），右侧是选中 PR 的详情——标题卡（状态、作者、说明与状态操作）、
 * 讨论 / 提交 / 数据变更 / 检查四个页签，以及常驻的「审核与合并」：候选与检查、各审批阶段的进度、阻塞意见、审核操作与合并。
 */
export class PullRequestView {
  private current: string | null = null;
  /**
   * 打开即重算（ADMIN-US-262）：刚打开、还没判定过的变更请求。第一次画出能下结论的详情时判定一次——预览待刷新且调用者有权就自动发
   * 一次 `candidate`——之后停留期间不再自动发：主干再次前进只显示待刷新与「刷新合并预览」，不换掉正在看的内容。
   */
  private armed: string | null = null;
  /** 本页面已尝试刷新过的组合（{@link PullRequestView.refreshKey}）：同一组只自动发一次，失败之后也不再自动重试。 */
  private readonly attempted = new Set<string>();
  /** 只凭审核权刷新、服务端仍判出冲突的组合：写明等待分支所有者处理，不报错。 */
  private readonly conflicted = new Set<string>();
  /** 正在刷新合并预览的变更请求。 */
  private refreshing: string | null = null;
  /** 检查定位（ADMIN-US-255 AC#7）：点了哪条检查，改动里的差异表高亮那条记录的那个字段。 */
  private located: { readonly prId: string; readonly recordId: string; readonly field: string | null } | null = null;
  /** 打开着的冲突处理面板（ADMIN-US-255）：哪条变更请求的与对话框句柄；每次重绘把此刻的三方内容交给它。 */
  private conflictDialog: { readonly prId: string; readonly dialog: ConflictDialog } | null = null;
  selectedRecord: string | null = null;
  filter = 'all';
  tab: DetailTab = 'changes';
  focusThread: string | null = null;
  /** 选中的变更请求。换成另一条（含从没有选中到选中）即「打开」，打开即重算随之为它武装一次。 */
  get selected(): string | null {
    return this.current;
  }
  set selected(id: string | null) {
    if (id !== this.current) this.armed = id;
    this.current = id;
  }
  /**
   * @param controller 提供团队页、PR 详情与按需读取的内容；内容未加载时同步读取返回 undefined，视图先显示占位。
   * @param perform 统一的执行入口，负责忙碌状态与错误提示。
   * @param render 请求重绘整个页面。
   * @param disclosures 内容较大的 details 的展开状态：只在展开时生成并加载内容。
   * @param localBranch 本机打开着的分支与它的 ↑N（同步工作台内核的 `branch`）：变更请求页据此写明本机还有几项未推送（ADMIN-US-262
   *   AC#5）；本机没有打开分支时为 null。
   */
  constructor(
    private readonly controller: CollaborationController,
    private readonly perform: Perform,
    private readonly render: () => void,
    private readonly disclosures: Disclosures,
    private readonly localBranch: () => Pick<SyncBranch, 'id' | 'unpushed'> | null = () => null
  ) {}
  view() {
    const layout = element('div', '', 'grid items-start gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]');
    const pr = this.controller.snapshot!.prs.find(item => item.id === this.selected);
    layout.append(
      this.list(),
      pr ?
        this.detail(pr)
      : emptyState(
          'git-pull-request',
          '选择一条变更请求查看详情',
          '分支推送之后，在「我的修改」页或分支菜单里送审；审核通过并通过检查后合并进主干。'
        )
    );
    return layout;
  }
  /** 选中一个 PR（通知、新建 PR 之后调用），切到它的「数据变更」或指定页签。 */
  show(prId: string, tab: DetailTab = 'changes'): void {
    this.selected = prId;
    this.selectedRecord = null;
    this.located = null;
    this.tab = tab;
  }
  /** 成员在界面上的名字（邮箱），不在成员列表里时显示短标识。 */
  private who(id: string | null | undefined): string {
    return personName(this.controller.snapshot?.members ?? [], id, this.controller.user);
  }
  private list(): HTMLElement {
    const data = this.controller.snapshot!;
    const view = section('变更请求', { icon: 'git-pull-request', description: '分支推送后发起，审核并通过检查后合并' });
    if (!data.prs.length)
      view.append(
        element('p', '还没有变更请求：分支推送之后，在「我的修改」页或分支菜单里送审', 'text-sm text-base-content/70')
      );
    const list = element('ul', '', 'menu w-full gap-1 p-0');
    for (const pr of [...data.prs].reverse()) {
      const status = prStatus[pr.status];
      const node = element('button', '', pr.id === this.selected ? 'menu-active items-start' : 'items-start');
      node.type = 'button';
      if (pr.id === this.selected) node.setAttribute('aria-current', 'true');
      // 可访问名称是「标题 · 状态」：中间的分隔符只给读屏器
      node.append(
        icon(status.icon, 'mt-0.5 size-4'),
        userElement('span', pr.title, 'min-w-0 flex-1 break-words'),
        element('span', ' · ', 'sr-only', true),
        badge(status.label, status.tone)
      );
      node.addEventListener('click', () => {
        this.selected = pr.id;
        this.selectedRecord = null;
        this.render();
      });
      const item = element('li');
      item.append(node);
      // 预览待刷新（ADMIN-US-262）：标记放在列表项按钮之外，名称仍是「标题 · 状态」，读屏经 aria-describedby 读出
      if (this.listStale(pr)) {
        const marker = staleMarker(pr, 'list');
        marker.classList.add('ms-9', 'mb-1');
        node.setAttribute('aria-describedby', marker.id);
        item.append(marker);
      }
      list.append(item);
    }
    view.append(list);
    if (data.earlier.prs)
      view.append(
        button('加载更早的变更请求', () => this.perform(() => this.controller.loadEarlierPrs()), false, {
          tone: 'ghost',
          size: 'xs'
        })
      );
    return view;
  }
  private detail(pr: PullRequest): HTMLElement {
    const view = element('div', '', 'min-w-0 space-y-4');
    view.append(this.header(pr));
    const card = element('section', '', 'rounded-box border border-base-300 bg-base-100');
    const tabs = element('div', '', 'border-b border-base-300 px-2 pt-1');
    tabs.append(
      tabList(
        '变更请求详情',
        'pr',
        (Object.keys(tabLabels) as DetailTab[]).map(id => ({ id, label: tabLabels[id], icon: tabIcons[id] })),
        this.tab,
        (id, focus) => {
          this.tab = id;
          this.render();
          if (focus) document.getElementById(`pr-tab-${id}`)?.focus();
        }
      )
    );
    const panel = tabPanel('pr', this.tab, 'space-y-4 p-4 sm:p-5');
    card.append(tabs, panel);
    view.append(card);
    // 候选、审核与讨论是 PR 详情，打开 PR 时才读取；读到之前各页签先显示占位
    const detail = this.controller.prDetail(pr.id);
    if (!detail) {
      panel.append(loading());
      return view;
    }
    this.openRefresh(pr, detail);
    this.syncConflicts(pr, detail);
    if (this.tab === 'discussion') panel.append(this.discussions(pr, detail));
    if (this.tab === 'commits') panel.append(this.commits(pr, detail));
    if (this.tab === 'changes') panel.append(...this.changes(pr, detail));
    if (this.tab === 'checks') panel.append(...this.checks(pr, detail));
    view.append(this.reviewControls(pr, detail));
    return view;
  }
  /** 标题卡：状态、标题、作者与修订、说明，以及状态操作与订阅。 */
  private header(pr: PullRequest): HTMLElement {
    const data = this.controller.snapshot!;
    const user = this.controller.user!;
    const status = prStatus[pr.status];
    const card = element('section', '', 'space-y-3 rounded-box border border-base-300 bg-base-100 p-4 sm:p-5');
    const top = element('div', '', 'flex flex-wrap items-start justify-between gap-3');
    const titles = element('div', '', 'min-w-0 space-y-1.5');
    const line = element('div', '', 'flex flex-wrap items-center gap-2');
    line.append(badge(status.label, status.tone), userElement('h3', pr.title, 'text-lg font-semibold break-words'));
    const task = data.tasks.find(item => item.id === pr.taskId);
    titles.append(
      line,
      element(
        'p',
        tx('{v0} 发起 · 修订 {v1} · 目标：{v2} · 来源分支：{v3}', {
          v0: this.who(pr.authorId),
          v1: pr.revision,
          v2: tx('主干'),
          v3: task?.name ?? shortId(pr.taskId)
        }),
        'text-sm text-base-content/70 break-words',
        true
      )
    );
    const actions = element('div', '', 'flex flex-wrap items-center gap-2');
    actions.append(...this.stateActions(pr));
    const subscribed = pr.subscribers.includes(user.id);
    actions.append(
      button(
        subscribed ? '取消订阅' : '订阅通知',
        () => this.run({ type: 'subscribe', prId: pr.id, subscribed: !subscribed }),
        false,
        { tone: 'ghost', icon: 'bell' }
      )
    );
    top.append(titles, actions);
    card.append(top);
    if (pr.description) card.append(userElement('p', pr.description, 'whitespace-pre-wrap break-words text-sm'));
    const unpushed = this.localUnpushed(pr, task?.ownerId === user.id);
    if (unpushed) {
      const note = element(
        'p',
        tx('本机还有 {v0} 项未推送，审核的仍是已推送的版本', { v0: unpushed }),
        'text-sm text-warning',
        true
      );
      note.setAttribute('role', 'status');
      note.dataset['testid'] = 'pr-unpushed-note';
      card.append(note);
    }
    return card;
  }
  /**
   * 本机还没推送的项数（ADMIN-US-262 AC#5「推送前页面写明本机还有 N 项未推送、审核的仍是已推送的版本」）：变更请求审核中、我是分支所有者、
   * 本机打开着的正是这条分支时取本机的 ↑N；其余为 0（不写）。
   *
   * @param owned - 我是这条分支的所有者
   */
  private localUnpushed(pr: PullRequest, owned: boolean): number {
    const local = this.localBranch();
    return pr.status === 'review' && owned && local?.id === pr.taskId ? local.unpushed : 0;
  }
  /**
   * 状态操作（ADMIN-US-262）：升级前未送审的那一条给分支所有者「送审」（无需审核时为「请求合并」）；未送审与审核中的给能管理它的
   * 成员「撤回」（作者）或「关闭」（有合并权的其他成员），同一条 `pr_state` 改为已关闭；已关闭的、分支还没合并时给「重新打开」，改回
   * 审核中（服务端在同一事务里生成合并预览）。分三步时的单独请求审核与「重开为未送审」不再有入口。
   */
  private stateActions(pr: PullRequest): HTMLElement[] {
    const actions: HTMLElement[] = [];
    if (pr.status === 'draft' && this.submitsDraft(pr)) actions.push(this.submitDraftButton(pr));
    if (!this.managesPr(pr)) return actions;
    if (pr.status === 'draft' || pr.status === 'review') actions.push(this.withdrawButton(pr));
    if (pr.status === 'closed' && !this.branchMerged(pr))
      actions.push(
        button(
          '重新打开',
          () => this.run({ type: 'pr_state', prId: pr.id, status: 'review', expectedRevision: pr.revision }),
          false,
          { tone: 'ghost', icon: 'git-pull-request', testid: 'change-request-reopen' }
        )
      );
    return actions;
  }
  /** 撤回（我是作者）或关闭（有合并权的其他成员）：同一条命令，改为已关闭；讨论与历史保留。 */
  private withdrawButton(pr: PullRequest): HTMLElement {
    const own = pr.authorId === this.controller.user!.id;
    const node = button(
      own ? '撤回' : '关闭',
      () => this.run({ type: 'pr_state', prId: pr.id, status: 'closed', expectedRevision: pr.revision }),
      false,
      { tone: 'ghost', icon: 'git-pull-request-closed', testid: 'change-request-withdraw' }
    );
    node.dataset['role'] = own ? 'withdraw' : 'close';
    return node;
  }
  /** 升级前未送审的那一条的「送审」：送审对话框预填它原来的标题与说明，确认后同一条进入审核中（AC#8）。 */
  private submitDraftButton(pr: PullRequest): HTMLElement {
    const merge = protectionOf(this.controller.snapshot!.policy.stages) === 'none';
    return button(merge ? '请求合并' : '送审', () => this.perform(() => this.submitDraft(pr.id)), false, {
      tone: 'primary',
      icon: 'send',
      testid: 'change-request-submit'
    });
  }
  /**
   * 送审未送审的那一条：确认之后发送审命令（带它的标识与云端分支头）；分支在确认之前有了新的版本时重读之后再确认，另一个标签页先送审了
   * 时打开已有的那一条。
   */
  private async submitDraft(prId: string): Promise<void> {
    let step = await this.submitDraftOnce(prId, null);
    while (step.kind === 'again') step = await this.submitDraftOnce(prId, step.notice);
    if (step.kind === 'stopped') return;
    this.show(step.prId, this.tab);
    this.render();
  }
  /** 一次确认与发送；这一条已不是未送审（别处送审或撤回了）时什么都不做。 */
  private async submitDraftOnce(prId: string, notice: string | null): Promise<SubmitOutcome | SubmitAgain> {
    const data = this.controller.snapshot!;
    const pr = data.prs.find(item => item.id === prId);
    const task = pr && data.tasks.find(item => item.id === pr.taskId);
    if (!pr || pr.status !== 'draft' || !task) return submitStopped;
    const merge = protectionOf(data.policy.stages) === 'none';
    const local = this.controller.task;
    const answer = await confirmSubmit({
      mode: merge ? 'request-merge' : 'submit',
      branchName: task.name,
      title: pr.title,
      description: pr.description,
      // 本机打开着的就是这条分支时写明已推送的版本数；别的分支本机不知道，只写截至的版本
      versions: local?.context.taskId === task.id ? local.commits.filter(commit => commit.synced).length : null,
      head: task.head,
      rows: [],
      unpushed: 0,
      schema: this.controller.schema(),
      notice
    });
    if (!answer) return submitStopped;
    return sendSubmit(this.controller, {
      id: pr.id,
      taskId: task.id,
      title: answer.title,
      description: answer.description,
      expectedSource: task.head,
      merge
    });
  }
  /**
   * 「数据变更」页签：三方合并预览与冲突（所有有查看权的成员都看得到，无权改值时只读，ADMIN-US-255）、尚无候选时的来源变化，或最终候选
   * 相对目标版本的差异。
   */
  private changes(pr: PullRequest, detail: PullRequestDetail): HTMLElement[] {
    const parts: HTMLElement[] = [];
    if (!['closed', 'merged'].includes(pr.status)) parts.push(this.previewControls(pr, detail));
    if (!pr.candidateId) {
      const task = this.controller.snapshot!.tasks.find(value => value.id === pr.taskId)!;
      const group = element('div', '', 'space-y-2');
      group.append(
        element('h4', '来源版本的改动（尚未形成最终合并预览）', 'text-sm font-semibold'),
        this.sourceChanges(task)
      );
      parts.push(group);
      return parts;
    }
    parts.push(this.candidateContent(pr, detail));
    return parts;
  }
  /**
   * 「检查」页签：最终候选的冲突与检查结果；还没有候选时说明检查尚未通过。冲突与不通过的检查逐项列出（AC#3）：用记录显示名与字段标签
   * 写明在哪，并写明各自的出路。
   */
  private checks(pr: PullRequest, detail: PullRequestDetail): HTMLElement[] {
    if (!pr.candidateId) return [alert('尚未生成最终合并预览，检查未通过', 'warning')];
    const candidate = detail.candidates[pr.candidateId];
    const parts: HTMLElement[] = [];
    if (!candidate.checks.length && !candidate.conflicts.length) parts.push(alert('检查全部通过', 'success'));
    else parts.push(this.issueList(pr, detail, candidate));
    parts.push(this.recordPicker(pr, detail));
    return parts;
  }
  /** 点一条检查：切到改动，差异表翻到并高亮那条记录的那个字段（ADMIN-US-255 AC#7）。 */
  private locate(pr: PullRequest, recordId: string, field: string | null) {
    this.located = { prId: pr.id, recordId, field };
    this.tab = 'changes';
    this.render();
    globalThis.requestAnimationFrame?.(() =>
      document
        .querySelector<HTMLElement>('[data-testid="diff-field"][data-highlighted="true"]')
        ?.scrollIntoView?.({ block: 'center' })
    );
  }
  /**
   * 冲突与不通过的检查（AC#3），每项一行：在哪（记录显示名 · 字段标签）、检查的说明与出路。检查项落在当前合并预览某处冲突的选择上时
   * （键 `记录/字段`，如那处手动填写的名称），出路是重新处理这处冲突，能改值的人另有「重新处理这处冲突」（ADMIN-US-255 AC#7）。
   */
  private issueList(pr: PullRequest, detail: PullRequestDetail, candidate: CandidateSummary): HTMLElement {
    const list = element('ul', '', 'space-y-2');
    const issue = (kind: 'conflict' | 'check', where: string, outlet: string, actions: HTMLElement[] = []) => {
      const item = element(
        'li',
        '',
        'flex items-start gap-2 rounded-box border border-error/40 bg-error/10 px-3 py-2 text-sm'
      );
      item.dataset['testid'] = 'preview-issue';
      item.dataset['issue'] = kind;
      const text = element('div', '', 'min-w-0 space-y-0.5');
      text.append(
        element('p', where, 'break-words font-medium', true),
        element('p', tx('出路：{v0}', { v0: tx(outlet) }), 'text-base-content/70', true)
      );
      if (actions.length) {
        const bar = element('div', '', 'flex flex-wrap gap-2 pt-1');
        bar.append(...actions);
        text.append(bar);
      }
      item.append(icon('circle-x', 'mt-0.5 size-4 shrink-0 text-error'), text);
      list.append(item);
    };
    for (const conflict of candidate.conflicts)
      issue(
        'conflict',
        tx('冲突：{v0}', { v0: this.place(candidate, conflict.recordId, conflict.field) }),
        conflictOutlet
      );
    for (const check of candidate.checks) {
      const locate = button('在改动里查看', () => this.locate(pr, check.recordId, check.field), false, {
        size: 'xs',
        testid: 'diff-check'
      });
      locate.dataset['recordId'] = check.recordId;
      if (check.field !== null) locate.dataset['field'] = check.field;
      const key = `${check.recordId}/${check.field}`;
      const chosen = candidate.resolutions.some(resolution => resolution.key === key);
      const actions = chosen && this.managesPr(pr) ? [locate, this.reopenButton(pr, detail, key)] : [locate];
      issue(
        'check',
        tx('检查不通过：{v0}：{v1}', { v0: this.place(candidate, check.recordId, check.field), v1: tx(check.message) }),
        chosen ? resolutionOutlet : checkOutlet,
        actions
      );
    }
    return list;
  }
  /** 「重新处理这处冲突」（ADMIN-US-255 AC#7）：切到改动并打开冲突处理面板，定位到那一处。 */
  private reopenButton(pr: PullRequest, detail: PullRequestDetail, key: string): HTMLElement {
    const node = button(
      '重新处理这处冲突',
      () => {
        this.tab = 'changes';
        this.render();
        this.openConflicts(pr, detail, key);
      },
      false,
      { size: 'xs', tone: 'ghost', icon: 'git-compare', testid: 'diff-check-conflict' }
    );
    node.dataset['conflictKey'] = key;
    return node;
  }
  /**
   * 一处冲突或检查在界面上的位置：「记录显示名 · 字段标签」（AC#3），整条记录的冲突写「整条记录」。记录取合并预览的结果，结果里没有时
   * （被删除）取主干上的；都没读到时写正在读取，读到之后重绘。不写记录标识（ADMIN-US-255 AC#7）。
   */
  private place(candidate: CandidateSummary, recordId: string, field: string | null): string {
    const schema = this.controller.schema();
    const rows = [this.controller.candidateContent(candidate.id)?.records, this.recordsAt(candidate.target)];
    const row = rows
      .map(records => (records && Object.hasOwn(records, recordId) ? records[recordId] : undefined))
      .find(value => value !== undefined);
    if (!schema || !row) return tx('正在读取记录…');
    const name = titleOf(schemaModel(schema).entity(row.entity), recordId, row);
    return [name, field === null ? tx('整条记录') : tx(fieldText(schema, row.entity, field))].join(' · ');
  }
  /** 「提交」页签：按 PR 分页读取来源任务在起点之后的提交，从新到旧列出，末尾可加载更早的提交；之后是历史候选。 */
  private commits(pr: PullRequest, detail: PullRequestDetail) {
    const view = element('div', '', 'space-y-3');
    view.append(element('h4', '版本历史', 'text-sm font-semibold'));
    const branch = { prId: pr.id };
    const history = this.controller.commitHistory(branch);
    if (!history) view.append(loading());
    const list = element('div', '', 'divide-y divide-base-300 rounded-box border border-base-300 empty:hidden');
    for (const commit of history?.commits ?? []) {
      const { details, open } = lazyDetails(`source-commit:${commit.id}`, this.disclosures);
      details.dataset['commitId'] = commit.id;
      details.className = 'group/commit';
      const summary = element(
        'summary',
        '',
        'flex cursor-pointer list-none items-center gap-3 px-3 py-2.5 text-sm hover:bg-base-200/60'
      );
      summary.append(
        icon('chevron-down', 'size-4 -rotate-90 transition group-open/commit:rotate-0'),
        userElement('span', commit.message, 'min-w-0 flex-1 truncate font-medium'),
        element('span', this.who(commit.authorId), 'hidden truncate text-xs text-base-content/70 sm:inline', true),
        code(shortId(commit.id), commit.id)
      );
      details.append(summary);
      const body = element('div', '', 'space-y-3 px-3 pb-3');
      body.append(
        element(
          'p',
          tx('父版本：{v0}', { v0: this.versionText(commit.parentIds[0]) }),
          'text-xs text-base-content/70',
          true
        )
      );
      if (open) body.append(this.commitRecords(commit.id));
      details.append(body);
      list.append(details);
    }
    view.append(list);
    if (history?.hasEarlier)
      view.append(
        button('加载更早的版本', () => this.perform(() => this.controller.loadEarlierCommits(branch)), false, {
          tone: 'ghost',
          size: 'xs'
        })
      );
    view.append(this.candidateHistory(pr, detail));
    return view;
  }
  private candidateHistory(pr: PullRequest, detail: PullRequestDetail) {
    const { details: history, open } = lazyDetails(`candidate-history:${pr.id}`, this.disclosures);
    history.className = 'group/candidates rounded-box border border-base-300';
    const summary = element(
      'summary',
      '',
      'flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-sm font-medium hover:bg-base-200/60'
    );
    summary.append(
      icon('chevron-down', 'size-4 -rotate-90 transition group-open/candidates:rotate-0'),
      element('span', '历史合并预览与审核')
    );
    history.append(summary);
    if (!open) return history;
    const body = element('div', '', 'space-y-2 px-3 pb-3');
    Object.values(detail.candidates)
      .filter(c => c.prId === pr.id)
      .forEach(c => {
        const { details: item, open: itemOpen } = lazyDetails(`candidate:${c.id}`, this.disclosures);
        item.className = 'rounded-field bg-base-200/60 px-3 py-2';
        item.append(
          element(
            'summary',
            tx('{v0} · 策略 v{v1}', { v0: shortId(c.id), v1: c.policyVersion }),
            'cursor-pointer text-sm',
            true
          )
        );
        if (itemOpen) item.append(this.candidateRecords(c.id));
        detail.reviews
          .filter(r => r.candidateId === c.id)
          .forEach(r =>
            item.append(
              element(
                'p',
                `${this.who(r.reviewerId)} · ${tx(reviewLabel(r.decision))} · ${r.reason}`,
                'text-xs text-base-content/70',
                true
              )
            )
          );
        body.append(item);
      });
    history.append(body);
    return history;
  }
  /** 提交头对应的记录：共享分支根没有记录（不请求）；内容未加载时返回 undefined，并触发加载。 */
  private recordsAt(id: string): Records | undefined {
    return id === this.controller.snapshot?.root ? {} : this.controller.commitContent(id)?.records;
  }
  /** 版本在界面上的写法：共享分支根（以及没有父的提交）显示为「空」，与没有任何合并时一致；其余显示短标识。 */
  private versionText(id: string | undefined): string {
    return id === undefined || id === this.controller.snapshot?.root ? tx('空') : shortId(id);
  }
  private commitRecords(id: string) {
    const commit = this.controller.commitContent(id);
    const schema = this.controller.schema();
    return commit && schema ? readOnlyRecords(commit.records, schema) : loading();
  }
  private candidateRecords(id: string) {
    const candidate = this.controller.candidateContent(id);
    const schema = this.controller.schema();
    return candidate && schema ? readOnlyRecords(candidate.records, schema) : loading();
  }
  /** 来源相对起点的记录差异；两个提交与数据模式都加载完成前先显示占位。 */
  private sourceChanges(task: Task) {
    const before = this.recordsAt(task.base);
    const after = this.recordsAt(task.head);
    const schema = this.controller.schema();
    return before && after && schema ? diffTable(before, after, schema, { key: `source:${task.id}` }) : loading();
  }
  private run(command: Omit<Command, 'operationId'> | Record<string, unknown>) {
    return this.runLazily(() => command);
  }
  /** 命令在 perform 内才构造，构造过程抛出的错误同样由 perform 统一报告。 */
  private runLazily(command: () => Omit<Command, 'operationId'> | Record<string, unknown>) {
    return this.perform(() => this.controller.run(command()));
  }
  /** 一个入口此刻可不可用：查功能权限表（ADMIN-US-242），读工作台本机库的授权快照，不读成员列表。 */
  private allows(key: SpaceFeatureKey): boolean {
    return this.controller.feature(key).state === 'available';
  }
  /**
   * 对象级条件里要看的单项权限（有没有合并权、审核权）：读同一份授权快照。只在入口经 {@link PullRequestView.allows} 判为可用之后
   * 叠加，不单独决定入口出不出现。
   */
  private holds(permission: Permission): boolean {
    return this.controller.grants().permissions.includes(permission);
  }
  /** 生成合并预览、撤回或关闭、重新打开（`managePr()`）：功能可用，且没有合并权时须是作者（对象级条件）。 */
  private managesPr(pr: PullRequest): boolean {
    return this.allows('manage-change-request') && (pr.authorId === this.controller.user!.id || this.holds('merge'));
  }
  /** 送审未送审的那一条（送审命令的 `editTask()`）：功能可用，且是来源分支的所有者（对象级条件）。 */
  private submitsDraft(pr: PullRequest): boolean {
    const task = this.controller.snapshot!.tasks.find(item => item.id === pr.taskId);
    return this.allows('create-change-request') && task?.ownerId === this.controller.user!.id;
  }
  /** 来源分支已经合并进主干（有已合并的变更请求）：已关闭的不能再重新打开。 */
  private branchMerged(pr: PullRequest): boolean {
    return this.controller.snapshot!.prs.some(item => item.taskId === pr.taskId && item.status === 'merged');
  }
  /**
   * 这一条上还能撤销阻塞意见与处理讨论（ADMIN-US-262 AC#13，服务端 `access.ts` 的 `unmergedPr()`）：进行中的，或已关闭而来源分支还没合并
   * 的——撤回不清除退回修改与必须处理的讨论，它们按分支拦着合并，已关闭的那条上同样要能解除。
   */
  private unblockable(pr: PullRequest): boolean {
    return pr.status === 'draft' || pr.status === 'review' || (pr.status === 'closed' && !this.branchMerged(pr));
  }
  /**
   * 有审核权但不合格的原因（C08、ADMIN-US-242）：作者本人不能审核自己的变更请求；有审批阶段时不在任何阶段的审核人名单里也不行；在当前
   * 合并预览上手动填写过取值的人不能批准它（ADMIN-US-263，C05 修订第 ① 项第四类，`approval.ts` 的 `reviewExclusion()`），退回修改照常。
   * 合格时为 null。
   *
   * @param candidate - 当前合并预览；还没有或还没读到时为 null
   */
  private reviewIneligible(pr: PullRequest, candidate: CandidateSummary | null): ReviewIneligible | null {
    const userId = this.controller.user!.id;
    if (pr.authorId === userId) return 'author';
    if (!listedInStages(this.controller.snapshot!.policy, userId)) return 'not-assigned';
    return reviewExclusion(pr, candidate)(userId) === 'manual-value' ? 'manual-value' : null;
  }
  /** 候选是否仍是当前版本：来源、目标、策略与数据模式都没有变（与服务端同一份口径，`preview.ts`）。 */
  private isCurrent(candidate: CandidateSummary, task: Task): boolean {
    return previewState(candidate, this.now(task)) === 'current';
  }
  /** 此刻的现值：分支头、主干头、策略修订与数据模式版本。 */
  private now(task: Task): PreviewNow {
    const data = this.controller.snapshot!;
    return {
      source: task.head,
      target: data.head,
      policyVersion: data.policy.version,
      schemaVersion: data.schemaVersion
    };
  }
  /** 来源分支。 */
  private taskOf(pr: PullRequest): Task {
    return this.controller.snapshot!.tasks.find(value => value.id === pr.taskId)!;
  }
  /**
   * 变更请求页上的「预览待刷新」（ADMIN-US-262，契约 C04）：审核中，且没有合并预览或预览记下的分支版本、主干版本、策略修订、数据模式版本
   * 与现值不同。批准与合并随之停用，有权的人打开即重算。
   */
  private needsRefresh(pr: PullRequest, detail: PullRequestDetail): boolean {
    if (pr.status !== 'review') return false;
    const candidate = pr.candidateId === null ? null : detail.candidates[pr.candidateId];
    return previewState(candidate, this.now(this.taskOf(pr))) !== 'current';
  }
  /**
   * 列表上的「预览待刷新」：同 {@link PullRequestView.needsRefresh}，预览按团队页补读的五列摘要判断（列表不读详情）；摘要没读到时不下结论。
   */
  private listStale(pr: PullRequest): boolean {
    if (pr.status !== 'review') return false;
    const data = this.controller.snapshot!;
    const task = data.tasks.find(value => value.id === pr.taskId);
    if (!task) return false;
    if (pr.candidateId === null) return true;
    if (!Object.hasOwn(data.previews, pr.candidateId)) return false;
    return previewState(data.previews[pr.candidateId], this.now(task)) !== 'current';
  }
  /** 刷新合并预览的去重键：变更请求修订号与此刻的主干头（另含策略修订与数据模式版本，它们变了同样是新的一组）。 */
  private refreshKey(pr: PullRequest): string {
    const data = this.controller.snapshot!;
    return [pr.id, pr.revision, data.head, data.policy.version, data.schemaVersion].join('|');
  }
  /**
   * 本机按共同起点、分支头与主干算的三方合并（同服务端的 `mergeRecords()`）：三方内容、数据模式与冲突；三份内容与数据模式没读到时为
   * undefined。
   */
  private localPreview(task: Task) {
    const source = this.recordsAt(task.head);
    const base = this.recordsAt(task.base);
    const target = this.controller.sharedRecords();
    const schema = this.controller.schema();
    if (!source || !base || !target || !schema) return undefined;
    const { conflicts } = mergeRecords(base, source, target, [], systemFieldOf(schema));
    return { records: { base, source, target }, schema, conflicts };
  }
  /**
   * 预览待刷新时调用者能做什么（ADMIN-US-262，功能权限表的 `refresh-preview`）：分支所有者（作者且有编辑权）与有合并权的成员可以触发；
   * 只有审核权的成员先用本机的 `mergeRecords()` 预判，有冲突就不发、等分支所有者处理（服务端此时也会以 conflict 拒绝）；其余不能触发。
   */
  private refreshRight(pr: PullRequest): RefreshRight {
    if (!this.allows('refresh-preview')) return 'none';
    if (this.managesPr(pr)) return 'send';
    if (!this.holds('review')) return 'none';
    if (this.conflicted.has(this.refreshKey(pr))) return 'conflict';
    const preview = this.localPreview(this.taskOf(pr));
    if (!preview) return 'wait';
    return preview.conflicts.length ? 'conflict' : 'send';
  }
  /**
   * 打开即重算（ADMIN-US-262，D-19）：刚打开的变更请求第一次画出详情时判定一次。预览待刷新、在线且调用者有权时自动发一次 `candidate`，
   * 同一组修订号与主干头只发一次；只有审核权时要等本机预判的内容读到再判定。判定过即不再自动发，停留期间的变化只显示待刷新与按钮。
   */
  private openRefresh(pr: PullRequest, detail: PullRequestDetail): void {
    if (this.armed !== pr.id || !this.controller.online) return;
    if (!this.needsRefresh(pr, detail)) {
      this.armed = null;
      return;
    }
    const right = this.refreshRight(pr);
    if (right === 'wait') return;
    this.armed = null;
    if (right === 'send' && !this.attempted.has(this.refreshKey(pr))) void this.refreshPreview(pr);
  }
  /**
   * 刷新合并预览：发不带冲突选择的 `candidate`（打开即重算与「刷新合并预览」按钮共用），这一组记为已尝试。两人同时打开时后到的得到
   * stale，当作别人已经刷新，重读后显示同一份；只凭审核权刷新、服务端判出冲突时记下，页面写明等待分支所有者处理。两者都不报错，
   * 其余失败照常提示，之后页面给出「刷新合并预览」，不自动重试。
   */
  private refreshPreview(pr: PullRequest): Promise<void> {
    const key = this.refreshKey(pr);
    this.attempted.add(key);
    this.refreshing = pr.id;
    return this.perform(async () => {
      try {
        await this.controller.run({ type: 'candidate', prId: pr.id, expectedRevision: pr.revision, resolutions: [] });
      } catch (error) {
        await this.refreshRefused(error, key);
      } finally {
        this.refreshing = null;
      }
    });
  }
  /** 刷新被拒：conflict 记下（只凭审核权时），stale 重读；其余照常抛给统一的失败提示。 */
  private async refreshRefused(error: unknown, key: string): Promise<void> {
    const code = error instanceof CollaborationError ? error.code : '';
    if (code === 'conflict') {
      this.conflicted.add(key);
      return;
    }
    if (code !== 'stale') throw error;
    await this.controller.refresh(true);
  }
  /**
   * 三方合并预览与冲突（ADMIN-US-255 步骤二）：合并预览由送审、推送与打开即重算自动生成（ADMIN-US-262 步骤三）；有冲突时写明几处，
   * 分支所有者与有合并权的成员「处理冲突」，其余有查看权的成员「查看冲突」（只读）。两者打开同一个冲突处理面板。版本短标识只在技术详情里。
   * 本机已没有冲突时清除这个场景的选择草稿。
   */
  private previewControls(pr: PullRequest, detail: PullRequestDetail) {
    const manages = this.managesPr(pr);
    const view = section('三方合并预览', {
      icon: 'git-compare',
      level: 3,
      description: '按共同起点、分支与主干三方比较合并结果；有冲突时逐处选择结果，按所选重新生成合并预览'
    });
    // 「pr-preview」是管理变更请求的入口（功能权限表 ADMIN-US-242）；只读呈现另用一个标识
    view.dataset['testid'] = manages ? 'pr-preview' : 'pr-preview-readonly';
    view.classList.replace('bg-base-100', 'bg-base-200/40');
    const task = this.taskOf(pr);
    const preview = this.localPreview(task);
    if (!preview) {
      view.append(loading());
      return view;
    }
    view.append(this.versionDetails(pr, task));
    if (!preview.conflicts.length) {
      if (manages) sessionStorage.removeItem(draftKey(this.draftScope(pr)));
      view.append(alert('没有冲突：合并预览自动生成，不需要手动操作', 'success'));
      return view;
    }
    const line = element('div', '', 'flex flex-wrap items-center justify-between gap-2');
    const count = element('p', tx('有 {v0} 处冲突', { v0: preview.conflicts.length }), 'text-sm font-medium', true);
    count.dataset['testid'] = 'conflict-count';
    line.append(
      count,
      button(manages ? '处理冲突' : '查看冲突', () => this.openConflicts(pr, detail), false, {
        tone: manages ? 'primary' : 'default',
        icon: 'git-compare',
        testid: 'conflict-open'
      })
    );
    view.append(line);
    return view;
  }
  /** 三方版本的短标识（技术详情，默认折叠）：共同起点、分支与主干。 */
  private versionDetails(pr: PullRequest, task: Task): HTMLElement {
    const details = element('details', '', 'text-xs text-base-content/70');
    details.dataset['disclosureKey'] = `preview-versions:${pr.id}`;
    details.append(
      element('summary', '技术详情', 'cursor-pointer'),
      element(
        'p',
        tx('共同起点 {v0} · 分支 {v1} · 主干 {v2}', {
          v0: this.versionText(task.base),
          v1: this.versionText(task.head),
          v2: this.versionText(this.controller.snapshot!.head)
        }),
        'mt-1 font-mono',
        true
      )
    );
    return details;
  }
  /** 选择草稿的场景：我 × 这个工作台 × 这条变更请求。 */
  private draftScope(pr: PullRequest): DraftScope {
    const workspace = this.controller.workspace;
    return {
      userId: this.controller.user!.id,
      teamId: workspace?.teamId ?? '',
      appId: workspace?.appId ?? '',
      scenario: `pr:${pr.id}`
    };
  }
  /**
   * 冲突处理面板的输入：此刻的三方内容与冲突；分支所有者写「我的」，其余写「分支的」；已有的选择取当前合并预览的，按位置配对；
   * 能改值时带草稿（会话存储），不能时只读。
   */
  private conflictInput(
    pr: PullRequest,
    detail: PullRequestDetail,
    preview: NonNullable<ReturnType<PullRequestView['localPreview']>>
  ): ConflictPanelInput {
    const data = this.controller.snapshot!;
    const task = this.taskOf(pr);
    const candidate = pr.candidateId ? detail.candidates[pr.candidateId] : undefined;
    const manages = this.managesPr(pr);
    return {
      schema: preview.schema,
      conflicts: preview.conflicts,
      records: preview.records,
      side: task.ownerId === this.controller.user!.id ? 'mine' : 'branch',
      resolutions: candidate?.resolutions ?? [],
      resolutionsCurrent:
        candidate !== undefined &&
        candidate.base === task.base &&
        candidate.source === task.head &&
        candidate.target === data.head,
      versions: [task.base, task.head, data.head].join('|'),
      readOnly: !manages,
      busy: this.refreshing === pr.id,
      drafts: manages ? { storage: sessionStorage, key: draftKey(this.draftScope(pr)) } : null
    };
  }
  /** 打开冲突处理面板（对话框）；`focusKey` 给出时定位到那一处。三方内容没读到时不打开（按钮在内容读到之前不出现）。 */
  private openConflicts(pr: PullRequest, detail: PullRequestDetail, focusKey?: string): void {
    const preview = this.localPreview(this.taskOf(pr));
    if (!preview) return;
    this.conflictDialog?.dialog.close();
    const dialog = openConflictDialog(
      this.conflictInput(pr, detail, preview),
      resolutions => this.confirmConflicts(pr.id, resolutions),
      focusKey
    );
    this.conflictDialog = { prId: pr.id, dialog };
  }
  /**
   * 确认冲突处理：按所选重新生成合并预览（`candidate`，带此刻的修订号）。成功后清除草稿、关闭面板；被以冲突位置已变化拒绝（`stale`）时
   * 面板不关闭，写明主干刚有新版本并重读，新的三方内容交给面板后按草稿规则逐项重新确认（ADMIN-US-255 AC#6）；其余失败照常提示。
   */
  private confirmConflicts(prId: string, resolutions: Resolution[]): Promise<void> {
    return this.perform(async () => {
      const pr = this.controller.snapshot!.prs.find(item => item.id === prId)!;
      try {
        await this.controller.run({ type: 'candidate', prId, expectedRevision: pr.revision, resolutions });
      } catch (error) {
        if (!(error instanceof CollaborationError) || error.code !== 'stale') throw error;
        this.conflictDialog?.dialog.panel.markStale();
        await this.controller.refresh(true);
        return;
      }
      this.conflictDialog?.dialog.panel.discardDraft();
      this.conflictDialog?.dialog.close();
      this.conflictDialog = null;
    });
  }
  /**
   * 每次重绘把此刻的三方内容交给打开着的面板（内容没变时面板什么都不做）；对话框已关闭、或变更请求已关闭或合并时放下它。
   */
  private syncConflicts(pr: PullRequest, detail: PullRequestDetail): void {
    const open = this.conflictDialog;
    if (!open || open.prId !== pr.id) return;
    if (open.dialog.closed || ['closed', 'merged'].includes(pr.status)) {
      open.dialog.close();
      this.conflictDialog = null;
      return;
    }
    const preview = this.localPreview(this.taskOf(pr));
    if (preview) open.dialog.panel.update(this.conflictInput(pr, detail, preview));
  }
  /** 最终候选的内容：相对目标版本的差异、记录定位与完整数据（展开后才渲染）。 */
  private candidateContent(pr: PullRequest, detail: PullRequestDetail): HTMLElement {
    const candidate = detail.candidates[pr.candidateId!];
    const view = element('div', '', 'space-y-3');
    view.dataset['candidate'] = candidate.id;
    view.append(element('h4', tx('最终合并预览 {v0}', { v0: shortId(candidate.id) }), 'text-sm font-semibold', true));
    const content = this.controller.candidateContent(candidate.id);
    const target = this.recordsAt(candidate.target);
    const schema = this.controller.schema();
    const located = this.located?.prId === pr.id ? this.located : undefined;
    if (content && target && schema)
      view.append(
        diffTable(target, content.records, schema, { key: `candidate:${candidate.id}`, highlight: located }),
        this.recordPicker(pr, detail)
      );
    else view.append(loading());
    const { details, open } = lazyDetails(`candidate-records:${candidate.id}`, this.disclosures);
    details.className = 'group/final rounded-box border border-base-300';
    const summary = element(
      'summary',
      '',
      'flex cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-sm font-medium hover:bg-base-200/60'
    );
    summary.append(
      icon('chevron-down', 'size-4 -rotate-90 transition group-open/final:rotate-0'),
      element('span', '查看最终完整数据')
    );
    details.append(summary);
    if (open) {
      const body = element('div', '', 'px-3 pb-3');
      body.append(content && schema ? readOnlyRecords(content.records, schema) : loading());
      details.append(body);
    }
    view.append(details);
    return view;
  }
  /**
   * 记录定位：选一条记录作为当前查看的位置（在线状态里上报，新评论默认锚定到它）；候选内容到齐之后才出现。
   */
  private recordPicker(pr: PullRequest, detail: PullRequestDetail): HTMLElement {
    const candidate = detail.candidates[pr.candidateId!];
    const content = candidate ? this.controller.candidateContent(candidate.id) : undefined;
    const target = candidate ? this.recordsAt(candidate.target) : undefined;
    const schema = this.controller.schema();
    if (!content || !target || !schema) return loading();
    const model = schemaModel(schema);
    const records = { ...target, ...content.records };
    const picker = select(
      '查看记录',
      [
        { value: '', label: tx('（不指定）') },
        ...Object.entries(records).map(([id, row]) => ({
          value: id,
          label: titleOf(model.entity(row.entity), id, row)
        }))
      ],
      this.selectedRecord ?? ''
    );
    picker.control.dataset['formKey'] = `record:${pr.id}`;
    picker.control.onchange = () => {
      this.selectedRecord = picker.control.value || null;
      this.render();
    };
    const box = element('div', '', 'grid gap-2 sm:max-w-md');
    box.append(picker.wrapper);
    const viewing = this.selectedRecord === null ? undefined : records[this.selectedRecord];
    if (this.selectedRecord && viewing)
      box.append(
        element(
          'p',
          tx('当前查看记录：{v0}', { v0: titleOf(model.entity(viewing.entity), this.selectedRecord, viewing) }),
          'text-xs text-base-content/70 break-all',
          true
        )
      );
    return box;
  }
  /**
   * 「审核与合并」：候选与检查、各审批阶段的进度、阻塞意见、审核操作与合并按钮；不随页签切换而消失。预览待刷新时写明接下来怎样
   * （ADMIN-US-262 步骤三），合并预览有冲突或检查不通过时写明出路（AC#3）；批准与合并做不了时保留、写明原因。
   */
  private reviewControls(pr: PullRequest, detail: PullRequestDetail) {
    const userId = this.controller.user!.id;
    // 团队页里的变更请求可能已指向详情还没读到的新预览：读到之前按没有预览处理
    const candidate =
      pr.candidateId !== null && Object.hasOwn(detail.candidates, pr.candidateId) ?
        detail.candidates[pr.candidateId]
      : null;
    const current = !!candidate && this.isCurrent(candidate, this.taskOf(pr));
    const view = section('审核与合并', { icon: 'shield-check', level: 3 });
    const checklist = element('ul', '', 'space-y-2 text-sm');
    const item = (state: CheckState, text: string) => {
      const entry = element('li', '', 'flex items-start gap-2');
      entry.append(
        icon(checkIcons[state].name, `mt-0.5 size-4 ${checkIcons[state].color}`),
        element('span', text, 'break-words', true)
      );
      return entry;
    };
    if (candidate) {
      checklist.append(
        item(
          current ? 'ok' : 'bad',
          tx('合并预览 {v0} · 主干保护修订号 {v1} · {v2}', {
            v0: shortId(candidate.id),
            v1: candidate.policyVersion,
            v2: current ? tx('当前版本') : tx('预览待刷新')
          })
        ),
        item(
          candidate.conflicts.length || candidate.checks.length ? 'bad' : 'ok',
          tx('未解决冲突：{v0} · 检查错误：{v1}', { v0: candidate.conflicts.length, v1: candidate.checks.length })
        )
      );
    } else checklist.append(item('pending', tx('尚未生成最终合并预览')));
    const governance = detail.governance;
    if (!governance.stages.length) checklist.append(item('ok', tx('没有审批阶段：仍要通过检查，且没有冲突与阻塞意见')));
    checklist.append(...this.stageRows(pr, detail, candidate));
    view.append(checklist);
    if (this.needsRefresh(pr, detail)) view.append(this.previewStatus(pr));
    if (candidate && current && (candidate.conflicts.length || candidate.checks.length))
      view.append(outlets(candidate));
    // 批准、退回修改：有审核权且合格（不是作者、在审批阶段的名单内）；有审核权但不合格时写明原因（ADMIN-US-242）。在当前合并预览上手动
    // 填写过取值的人只有退回修改（ADMIN-US-263 AC#7）
    const ineligible = this.allows('review') && pr.status === 'review' ? this.reviewIneligible(pr, candidate) : null;
    const canReview =
      this.allows('review') && pr.status === 'review' && (ineligible === null || ineligible === 'manual-value');
    // 撤销阻塞意见：功能可用，这一条进行中、或已关闭而分支还没合并（ADMIN-US-262 AC#13），且我不在排除名单上——作者、在当前合并预览上
    // 手动填写过取值的人都没有这个入口（ADMIN-US-263，C05 修订第 ⑥ 项；服务端同样拒绝）
    const canDismiss =
      this.allows('dismiss-blocker') && this.unblockable(pr) && reviewExclusion(pr, candidate)(userId) === null;
    if (ineligible) view.append(ineligibleNote(ineligible));
    const reason = input('审核或撤销理由', '', 'text', { placeholder: '写给作者与其他审核者' });
    // 已合并的变更请求不列拦截项：分支已是终态
    if (pr.status !== 'merged') view.append(...this.blockerList(pr, detail, reason.control, canDismiss));
    const own = governance.blockers.some(blocker => blocker.prId === pr.id);
    if (canReview || (canDismiss && own)) {
      const form = element('div', '', 'space-y-3 rounded-box bg-base-200/60 p-3');
      form.append(reason.wrapper);
      if (canReview) form.append(this.reviewActions(pr, detail, reason.control, current, ineligible === null));
      view.append(form);
    }
    if (candidate && this.allows('merge') && pr.status === 'review')
      view.append(
        ...gatedButton(
          '合并到主干',
          () =>
            this.run({
              type: 'merge',
              prId: pr.id,
              candidateId: candidate.id,
              expectedSource: candidate.source,
              expectedTarget: candidate.target
            }),
          mergeGate(pr, detail, candidate, current),
          { tone: 'primary', icon: 'git-merge', size: 'md', className: 'w-full sm:w-auto', testid: 'pr-merge' }
        )
      );
    return view;
  }
  /**
   * 拦着合并的退回修改与必须处理讨论，按分支列出（ADMIN-US-262 步骤五，AC#13、AC#14，契约 C12）：这一条上的退回修改逐条写明，能撤销时给
   * 「撤销此阻塞意见」；同一条分支上其他变更请求（含已撤回、已关闭的）与另存前的原分支上变更请求上的，按变更请求分组
   * （{@link PullRequestView.blockingRequest}），撤销与解决讨论在那一条上进行。这一条上的必须处理讨论在「讨论」页签里。
   */
  private blockerList(
    pr: PullRequest,
    detail: PullRequestDetail,
    reason: HTMLInputElement,
    canDismiss: boolean
  ): HTMLElement[] {
    const { blockers, threads, requests } = detail.governance;
    const own = blockers
      .filter(blocker => blocker.prId === pr.id)
      .map(blocker => {
        const entry = this.blockerEntry(blocker);
        if (canDismiss) entry.append(this.dismissButton(pr, detail, blocker, reason));
        return entry;
      });
    const elsewhere = requests.map(request =>
      this.blockingRequest(
        request,
        request.taskId === pr.taskId,
        blockers.filter(blocker => blocker.prId === request.id),
        threads.filter(thread => thread.prId === request.id).length
      )
    );
    return [...own, ...elsewhere];
  }
  /** 这一条上的一条退回修改：审核者与原因。 */
  private blockerEntry(blocker: Review): HTMLElement {
    const entry = element(
      'div',
      '',
      'flex flex-wrap items-center justify-between gap-2 rounded-box border border-error/40 bg-error/10 px-3 py-2'
    );
    entry.append(
      element(
        'p',
        tx('退回修改：{v0} — {v1}', { v0: this.who(blocker.reviewerId), v1: blocker.reason }),
        'text-sm break-words',
        true
      )
    );
    return entry;
  }
  /** 「撤销此阻塞意见」：记在这一条上、针对这名审核者，理由取审核区的理由一栏。 */
  private dismissButton(pr: PullRequest, detail: PullRequestDetail, blocker: Review, reason: HTMLInputElement) {
    return button(
      '撤销此阻塞意见',
      () =>
        this.run({
          type: 'dismiss',
          prId: pr.id,
          reviewerId: blocker.reviewerId,
          expectedRevision: reviewRevision(detail.reviews, pr.id, blocker.reviewerId),
          reason: reason.value
        }),
      false,
      { tone: 'ghost', size: 'xs', icon: 'x', testid: 'pr-dismiss' }
    );
  }
  /**
   * 另一条变更请求上的拦截项（ADMIN-US-262 AC#13、AC#14）：写明是哪一条（标题与状态；在另存前的原分支上时连分支名一起写）、上面仍生效的
   * 退回修改与未解决的必须处理讨论条数，并给出「打开这条变更请求」——有退回修改时停在当前页签（审核区常驻），只有讨论时打开「讨论」页签。
   */
  private blockingRequest(
    request: BlockingRequest,
    sameBranch: boolean,
    blockers: readonly Review[],
    threads: number
  ): HTMLElement {
    const box = element('div', '', 'space-y-1 rounded-box border border-error/40 bg-error/10 px-3 py-2');
    box.dataset['testid'] = 'pr-blocking-request';
    box.dataset['prId'] = request.id;
    const head = element('div', '', 'flex flex-wrap items-center justify-between gap-2');
    const status = tx(prStatus[request.status].label);
    head.append(
      sameBranch ?
        withUserContent(
          '在变更请求「{v0}」（{v1}）上',
          { v0: request.title, v1: status },
          'v0',
          'min-w-0 text-sm font-medium break-words'
        )
      : withUserContent(
          '在分支「{v0}」的变更请求「{v1}」（{v2}）上',
          { v0: request.branch, v1: request.title, v2: status },
          ['v0', 'v1'],
          'min-w-0 text-sm font-medium break-words'
        ),
      button('打开这条变更请求', () => this.openRequest(request.id, blockers.length ? this.tab : 'discussion'), false, {
        tone: 'ghost',
        size: 'xs',
        icon: 'arrow-right',
        testid: 'pr-blocking-open'
      })
    );
    const items = element('ul', '', 'space-y-0.5 text-sm');
    for (const blocker of blockers)
      items.append(
        element(
          'li',
          tx('退回修改：{v0} — {v1}', { v0: this.who(blocker.reviewerId), v1: blocker.reason }),
          'break-words',
          true
        )
      );
    if (threads) items.append(element('li', tx('{v0} 条必须处理的讨论未解决', { v0: threads }), '', true));
    box.append(head, items);
    return box;
  }
  /** 打开同一条分支上的另一条变更请求（拦截项所在的那一条）：团队页窗口之外的先读进来，再切到它的 `tab` 页签。 */
  private openRequest(prId: string, tab: DetailTab): Promise<void> {
    return this.perform(async () => {
      await this.controller.loadPr(prId);
      this.show(prId, tab);
      this.render();
    });
  }
  /**
   * 预览待刷新时的说明（ADMIN-US-262 步骤三，AC#6、AC#8）：`preview-stale` 标记，以及接下来怎样——正在刷新；「刷新合并预览」
   * （`preview-refresh`，自动重算失败之后，或停留期间主干又前进了）；只有审核权、有冲突时等分支所有者处理；只读成员等有权的人打开。
   */
  private previewStatus(pr: PullRequest): HTMLElement {
    const box = element(
      'div',
      '',
      'flex flex-wrap items-center gap-2 rounded-box border border-warning/50 bg-warning/10 px-3 py-2 text-sm'
    );
    box.append(staleMarker(pr, 'page'), this.refreshNext(pr));
    return box;
  }
  /** 预览待刷新时的下一步，见 {@link PullRequestView.previewStatus}。 */
  private refreshNext(pr: PullRequest): HTMLElement {
    if (this.refreshing === pr.id) return refreshNote('refreshing', '正在刷新合并预览…');
    const right = this.refreshRight(pr);
    if (right === 'conflict') return refreshNote('conflict', '主干的新版本与这条分支有冲突，等待分支所有者处理');
    if (right === 'none')
      return refreshNote('waiting', '等待分支所有者、审核者或有合并权的成员打开这条变更请求，合并预览随之刷新');
    if (right === 'wait') return loading();
    return button('刷新合并预览', () => this.refreshPreview(pr), false, {
      tone: 'ghost',
      size: 'xs',
      icon: 'refresh-cw',
      testid: 'preview-refresh'
    });
  }
  /**
   * 审核者的操作：批准当前合并预览或退回修改，不选阶段——批准由服务端归入阶段（ADMIN-US-263 步骤二，C05 修订第 ② 项），命令不带阶段标识。
   * 批准做不了时保留、原因写在下方（ADMIN-US-262 步骤三）：预览待刷新、有冲突、检查不通过，或我合格的阶段的前置都还没完成
   * （`stage-waiting`，写明在等哪几个阶段，`approval.ts` 的 `stageWaiting()`）。`approvable` 为 false 时（在当前合并预览上手动填写过取值）
   * 只有退回修改。
   */
  private reviewActions(
    pr: PullRequest,
    detail: PullRequestDetail,
    reason: HTMLInputElement,
    current: boolean,
    approvable: boolean
  ) {
    const policy = this.controller.snapshot!.policy;
    const userId = this.controller.user!.id;
    const candidate = pr.candidateId ? detail.candidates[pr.candidateId] : null;
    const task = this.taskOf(pr);
    const actions = element('div', '', 'flex flex-wrap items-end gap-2');
    const review = (decision: 'approve' | 'request_changes') =>
      this.run({
        type: 'review',
        prId: pr.id,
        candidateId: current ? candidate!.id : null,
        expectedSource: task.head,
        decision,
        reason: reason.value,
        expectedRevision: reviewRevision(detail.reviews, pr.id, userId)
      });
    const back = button('退回修改', () => review('request_changes'), false, {
      tone: 'warning',
      icon: 'circle-alert',
      testid: 'pr-request-changes'
    });
    if (!approvable) {
      actions.append(back);
      return actions;
    }
    const waiting = stageWaiting(policy, detail.governance.stages, userId);
    const [approve, why] = gatedButton(
      '批准当前合并预览',
      () => review('approve'),
      approveGate(current ? candidate : null, waiting.length > 0),
      { tone: 'success', icon: 'check', testid: 'pr-approve' },
      {
        v0: policy.stages
          .filter(stage => waiting.includes(stage.id))
          .map(stage => stage.name)
          .join(tx('、'))
      }
    );
    actions.append(approve, back);
    if (!why) return actions;
    const box = element('div', '', 'space-y-1');
    box.append(actions, why);
    return box;
  }
  /**
   * 各审批阶段一行（ADMIN-US-263 步骤二，AC#4）：`pr-stage`，写明已有几人、还差几人与计入这一阶段的人（服务端归入的结果，
   * `governance.stages`），以及 {@link PullRequestView.stageHints} 的说明。
   */
  private stageRows(pr: PullRequest, detail: PullRequestDetail, candidate: CandidateSummary | null): HTMLElement[] {
    const hints = this.stageHints(pr, detail, candidate);
    return detail.governance.stages.map(stage => {
      const row = element('li', '', 'flex items-start gap-2');
      row.dataset['testid'] = 'pr-stage';
      row.dataset['stageId'] = stage.id;
      row.dataset['complete'] = String(stage.complete);
      const body = element('div', '', 'min-w-0 space-y-0.5');
      const status =
        stage.complete ?
          tx('{v0}：已满足（已有 {v1} 人）', { v0: stage.name, v1: stage.approved })
        : tx('{v0}：已有 {v1} 人，还差 {v2} 人', {
            v0: stage.name,
            v1: stage.approved,
            v2: stage.minimum - stage.approved
          });
      body.append(element('p', status, 'break-words', true));
      if (stage.approverIds.length)
        body.append(
          element(
            'p',
            tx('计入此阶段：{v0}', { v0: stage.approverIds.map(id => this.who(id)).join(tx('、')) }),
            'text-xs text-base-content/70 break-words',
            true
          )
        );
      body.append(...hints.filter(hint => hint.stageId === stage.id).map(hint => hint.node));
      const state: CheckState = stage.complete ? 'ok' : 'pending';
      row.append(icon(checkIcons[state].name, `mt-0.5 size-4 ${checkIcons[state].color}`), body);
      return row;
    });
  }
  /**
   * 阶段行上的说明（ADMIN-US-263 AC#4 配置四），`pr-stage-hint`（`data-kind`），各带所在阶段的标识：有效但暂不计入的批准挂在他合格的第一个
   * 阶段上——那个阶段已满（`full`），或在等前置阶段完成（`waiting`）；名单指定了某人、而他的批准已计入别的阶段时，在这个未完成的阶段上写明
   * 已计入哪个阶段与出路（`counted-elsewhere`，见 {@link reassignmentTexts}）：出路按同一份归入规则推演（`approval.ts` 的 `reassignment()`），
   * 照做确实能改计入时才写，否则只写已计入哪个阶段。暂不计入的批准与出路都用同一份归入规则推导（`stageAssignment()`，成员取团队页的成员
   * 列表）。还没有合并预览时没有说明。
   */
  private stageHints(
    pr: PullRequest,
    detail: PullRequestDetail,
    candidate: CandidateSummary | null
  ): { stageId: string; node: HTMLElement }[] {
    if (!candidate) return [];
    const data = this.controller.snapshot!;
    const members = Object.fromEntries(data.members.map(member => [member.id, member]));
    const excluded = reviewExclusion(pr, candidate);
    const { uncounted } = stageAssignment(data.policy, members, detail.reviews, pr, candidate, excluded);
    const stages = detail.governance.stages;
    const hints: { stageId: string; node: HTMLElement }[] = [];
    const add = (stageId: string, kind: 'full' | 'waiting' | 'counted-elsewhere', text: string) => {
      const node = element('p', text, 'text-xs text-base-content/70 break-words', true);
      node.dataset['testid'] = 'pr-stage-hint';
      node.dataset['kind'] = kind;
      hints.push({ stageId, node });
    };
    // 暂不计入的人按他合格的第一个阶段分组（策略顺序）
    const placed = uncounted.flatMap(id => {
      const first = data.policy.stages.find(stage => !stage.reviewers.length || stage.reviewers.includes(id));
      return first ? [{ id, stageId: first.id }] : [];
    });
    for (const [stageId, items] of Map.groupBy(placed, item => item.stageId)) {
      const full = stages.some(stage => stage.id === stageId && stage.complete);
      const text = full ? '此阶段已满：{v0} 的批准已接受，暂不计入' : '{v0} 的批准已接受，等前置阶段完成后计入此阶段';
      add(stageId, full ? 'full' : 'waiting', tx(text, { v0: items.map(item => this.who(item.id)).join(tx('、')) }));
    }
    // 未完成的阶段名单指定的人，批准已计入别的阶段
    const moved = data.policy.stages
      .filter(item => stages.some(row => row.id === item.id && !row.complete))
      .flatMap(stage =>
        stage.reviewers.flatMap(id => {
          const elsewhere = stages.find(row => row.id !== stage.id && row.approverIds.includes(id));
          return elsewhere ? [{ stageId: stage.id, id, elsewhere: elsewhere.name }] : [];
        })
      );
    for (const { stageId, id, elsewhere } of moved) {
      const path = reassignment(data.policy, members, detail.reviews, pr, candidate, excluded, id, stageId);
      add(stageId, 'counted-elsewhere', tx(reassignmentTexts[path ?? 'none'], { v0: this.who(id), v1: elsewhere }));
    }
    return hints;
  }
  /** 评论锚定的候选版本：展开时才读取候选内容并渲染该记录。 */
  private anchoredVersion(thread: Thread, candidateId: string, recordId: string) {
    const { details, open } = lazyDetails(`thread-version:${thread.id}`, this.disclosures);
    details.append(element('summary', '查看评论锚定版本', 'cursor-pointer text-xs font-medium text-base-content/70'));
    if (!open) return details;
    const candidate = this.controller.candidateContent(candidateId);
    const schema = this.controller.schema();
    if (!candidate || !schema) {
      details.append(loading());
      return details;
    }
    const record = candidate.records[recordId];
    const body = element('div', '', 'mt-2 space-y-2');
    body.append(
      userElement('p', valueText(thread.field ? record?.fields[thread.field] : record), 'text-sm font-mono break-all'),
      readOnlyRecords(record ? { [recordId]: record } : {}, schema)
    );
    details.append(body);
    return details;
  }
  /** 讨论的处理历史：展开时才按线程读取审计事件。 */
  private threadHistory(thread: Thread) {
    const { details, open } = lazyDetails(`thread-history:${thread.id}`, this.disclosures);
    details.append(element('summary', '讨论处理历史', 'cursor-pointer text-xs font-medium text-base-content/70'));
    if (!open) return details;
    const events = this.controller.threadEvents(thread.id);
    if (!events) details.append(loading());
    else {
      const list = element('ul', '', 'mt-2 space-y-1 text-xs text-base-content/70');
      events.forEach(event => {
        const entry = element('li', `${this.who(event.actorId)} · ${tx(auditLabel(event.action))} · `, '', true);
        entry.append(timeElement(event.at));
        list.append(entry);
      });
      details.append(list);
    }
    return details;
  }
  /** 一条评论：头像、作者与时间、正文；自己的评论可以展开编辑或删除。 */
  private comment(pr: PullRequest, thread: Thread, comment: Comment): HTMLElement {
    const userId = this.controller.user!.id;
    const name = this.who(comment.authorId);
    const entry = element('li', '', 'flex gap-3');
    entry.dataset['commentId'] = comment.id;
    entry.dataset['authorId'] = comment.authorId;
    const body = element('div', '', 'min-w-0 flex-1 space-y-1');
    const meta = element('p', '', 'flex flex-wrap items-center gap-x-2 text-xs text-base-content/70');
    meta.append(element('span', name, 'font-medium text-base-content', true), timeElement(comment.at));
    body.append(
      meta,
      comment.deleted ?
        element('p', '评论已删除', 'text-sm italic text-base-content/70')
      : userElement('p', comment.body, 'whitespace-pre-wrap break-words text-sm')
    );
    const editable =
      comment.authorId === userId &&
      !comment.deleted &&
      this.allows('comment') &&
      !['closed', 'merged'].includes(pr.status);
    if (editable) {
      const editor = element('details', '', 'text-sm');
      editor.dataset['testid'] = 'pr-comment-edit';
      editor.dataset['disclosureKey'] = `comment-edit:${comment.id}`;
      editor.append(element('summary', '编辑', 'cursor-pointer text-xs font-medium text-base-content/70'));
      const edit = input('编辑我的评论', comment.body);
      edit.control.dataset['formKey'] = `comment:${comment.id}:${comment.revision}`;
      const actions = element('div', '', 'mt-2 flex flex-wrap items-end gap-2');
      edit.wrapper.classList.add('flex-1');
      actions.append(
        edit.wrapper,
        button('保存评论', () =>
          this.run({
            type: 'edit_comment',
            threadId: thread.id,
            commentId: comment.id,
            body: edit.control.value,
            deleted: false,
            expectedRevision: comment.revision
          })
        ),
        button(
          '删除评论',
          () =>
            this.run({
              type: 'edit_comment',
              threadId: thread.id,
              commentId: comment.id,
              body: '',
              deleted: true,
              expectedRevision: comment.revision
            }),
          false,
          { tone: 'ghost', icon: 'trash-2' }
        )
      );
      editor.append(actions);
      body.append(editor);
    }
    entry.append(avatar(name, 'sm'), body);
    return entry;
  }
  private thread(pr: PullRequest, detail: PullRequestDetail, thread: Thread): HTMLElement {
    const box = element('article', '', 'space-y-3 rounded-box border border-base-300 bg-base-100 p-3 sm:p-4');
    box.id = `thread-${thread.id}`;
    const flags = element('div', '', 'flex flex-wrap items-center gap-2');
    if (thread.required) flags.append(badge('必须处理', 'error'));
    flags.append(
      badge(thread.resolved ? '已解决' : '未解决', thread.resolved ? 'success' : 'warning'),
      badge(thread.candidateId === pr.candidateId ? '当前版本' : '历史位置', 'ghost')
    );
    const anchor = [thread.recordId, thread.field].filter(Boolean).join(' / ');
    if (anchor) flags.append(element('span', anchor, 'font-mono text-xs text-base-content/70 break-all', true));
    box.append(flags);
    const comments = element('ul', '', 'space-y-3');
    thread.comments.forEach(comment => comments.append(this.comment(pr, thread, comment)));
    box.append(comments);
    const extras = element('div', '', 'flex flex-wrap gap-x-4 gap-y-1');
    if (thread.candidateId && thread.recordId && detail.candidates[thread.candidateId])
      extras.append(this.anchoredVersion(thread, thread.candidateId, thread.recordId));
    extras.append(this.threadHistory(thread));
    box.append(extras);
    const actions = this.threadActions(pr, thread);
    if (actions) box.append(actions);
    return box;
  }
  /**
   * 讨论下方的操作：进行中的变更请求上有评论权时可以回复；处理讨论（标记已解决或重新打开）要功能可用，且没有审核权与合并权时须是讨论的
   * 发起者（对象级条件，ADMIN-US-242）——已关闭而分支还没合并的变更请求上同样可以处理（ADMIN-US-262 AC#13：必须处理的讨论按分支拦着
   * 合并），只是不能回复。两样都没有时为 null。
   */
  private threadActions(pr: PullRequest, thread: Thread): HTMLElement | null {
    const initiator = thread.comments[0]?.authorId === this.controller.user!.id;
    const resolvable =
      this.allows('resolve-thread') &&
      this.unblockable(pr) &&
      (initiator || this.holds('review') || this.holds('merge'));
    const replies = this.allows('comment') && !['closed', 'merged'].includes(pr.status);
    if (!replies && !resolvable) return null;
    const form = element('div', '', 'space-y-2 border-t border-base-300 pt-3');
    const actions = element('div', '', 'flex flex-wrap justify-end gap-2');
    if (resolvable) actions.append(this.resolveButton(thread));
    if (!replies) {
      form.append(actions);
      return form;
    }
    const reply = textarea('回复', '', { placeholder: '回复这条讨论' });
    reply.control.dataset['formKey'] = `reply:${thread.id}`;
    actions.append(
      button(
        '发送回复',
        () => this.run({ type: 'reply', threadId: thread.id, body: reply.control.value, mentions: [] }),
        false,
        { icon: 'send', testid: 'pr-reply' }
      )
    );
    form.append(reply.wrapper, actions);
    return form;
  }
  /** 处理讨论：「标记已解决」或「重新打开讨论」。 */
  private resolveButton(thread: Thread): HTMLButtonElement {
    return button(
      thread.resolved ? '重新打开讨论' : '标记已解决',
      () =>
        this.run({
          type: 'resolve_thread',
          threadId: thread.id,
          resolved: !thread.resolved,
          expectedRevision: thread.revision
        }),
      false,
      { tone: 'ghost', icon: thread.resolved ? 'circle-dot' : 'circle-check', testid: 'pr-resolve-thread' }
    );
  }
  private discussions(pr: PullRequest, detail: PullRequestDetail) {
    const view = element('div', '', 'space-y-4');
    const data = this.controller.snapshot!;
    const userId = this.controller.user!.id;
    const filter = select(
      '讨论筛选',
      [
        { value: 'all', label: tx('全部') },
        { value: 'required', label: tx('必须处理') },
        { value: 'open', label: tx('未解决') },
        { value: 'mine', label: tx('我参与的') },
        { value: 'current', label: tx('当前版本') }
      ],
      this.filter
    );
    filter.control.onchange = () => {
      this.filter = filter.control.value;
      this.render();
    };
    filter.wrapper.classList.add('max-w-xs');
    view.append(filter.wrapper);
    const visible = detail.threads.filter(
      t =>
        t.prId === pr.id &&
        (this.filter !== 'required' || t.required) &&
        (this.filter !== 'open' || !t.resolved) &&
        (this.filter !== 'mine' || t.comments.some(c => c.authorId === userId)) &&
        (this.filter !== 'current' || t.candidateId === pr.candidateId)
    );
    if (!visible.length) view.append(element('p', '没有符合筛选的讨论', 'text-sm text-base-content/70'));
    visible.forEach(thread => view.append(this.thread(pr, detail, thread)));
    if (!this.allows('comment') || ['closed', 'merged'].includes(pr.status)) return view;
    const form = section('发表评论', { icon: 'message-square', level: 3 });
    form.classList.replace('bg-base-100', 'bg-base-200/40');
    const body = textarea('新评论', '', { placeholder: '对这条变更请求、某条记录或某个字段发表意见' });
    const record = input('记录标识（留空为变更请求讨论）', this.selectedRecord ?? '');
    const field = input('字段名（可选）');
    const required = checkbox('必须处理');
    required.wrapper.dataset['testid'] = 'pr-comment-required';
    const mention = select('提及成员', [
      { value: '', label: tx('不提及') },
      ...data.members.map(m => ({ value: m.id, label: m.email }))
    ]);
    const anchors = element('div', '', 'grid gap-3 sm:grid-cols-3');
    anchors.append(record.wrapper, field.wrapper, mention.wrapper);
    const actions = element('div', '', 'flex flex-wrap items-center justify-between gap-3');
    actions.append(
      this.allows('mark-required') ? required.wrapper : element('span'),
      button(
        '发表评论',
        () =>
          this.run({
            type: 'thread',
            id: crypto.randomUUID(),
            prId: pr.id,
            candidateId: pr.candidateId,
            recordId: record.control.value || null,
            field: field.control.value || null,
            body: body.control.value,
            required: required.control.checked,
            mentions: mention.control.value ? [mention.control.value] : []
          }),
        false,
        { tone: 'primary', icon: 'send', testid: 'pr-comment' }
      )
    );
    form.append(body.wrapper, anchors, actions);
    view.append(form);
    return view;
  }
}

/** 审核决定在界面上的写法。 */
function reviewLabel(decision: string): string {
  return (
    decision === 'approve' ? '批准'
    : decision === 'request_changes' ? '退回修改'
    : decision
  );
}

/** 审计动作（即命令类型）在界面上的写法；不认识的动作原样显示。 */
export const auditLabels: Record<string, string> = {
  bootstrap: '初始化工作台',
  invite: '创建邀请',
  revoke_invite: '撤销邀请',
  accept_invite: '接受邀请',
  decline_invite: '拒绝邀请',
  member: '更新成员权限',
  // 退出工作台（ADMIN-US-272）；ADMIN-US-259 交付时并入审计动作登记表
  leave: '退出工作台',
  policy: '更新主干保护',
  schema: '登记数据模式',
  task: '新建分支',
  fork: '另存为新分支',
  // 更新分支的接替登记（ADMIN-US-256）：被接替的分支停在「已被接替」，接替分支从新起点继续
  succeed: '更新分支',
  upload: '推送版本',
  pr: '创建变更请求',
  submit: '送审',
  pr_state: '更改变更请求状态',
  subscribe: '订阅通知',
  // 打开即重算、「刷新合并预览」与按所选重新生成都是这一条命令；操作者一栏写明是谁刷新的（ADMIN-US-262）
  candidate: '刷新合并预览',
  review: '审核',
  dismiss: '撤销阻塞意见',
  merge: '合并到主干',
  // 一键合并到主干（ADMIN-US-262 步骤四）：建变更请求、生成合并预览与合并在同一条命令里
  merge_branch: '合并到主干',
  thread: '发表评论',
  reply: '回复讨论',
  edit_comment: '编辑评论',
  resolve_thread: '处理讨论',
  read_notice: '阅读通知'
};

/** 审计动作的中文原文（未翻译）。 */
export function auditLabel(action: string): string {
  return auditLabels[action] ?? action;
}

/**
 * 「预览待刷新」标记 `preview-stale`（ADMIN-US-262）：列表项旁与变更请求页上各一个，带变更请求标识，`data-place` 区分在列表
 * （`list`）还是页面（`page`）上。
 */
function staleMarker(pr: PullRequest, place: 'list' | 'page'): HTMLElement {
  const marker = badge('预览待刷新', 'warning');
  marker.id = `preview-stale-${place}-${pr.id}`;
  marker.dataset['testid'] = 'preview-stale';
  marker.dataset['prId'] = pr.id;
  marker.dataset['place'] = place;
  return marker;
}

/** 预览待刷新时写明的下一步（`preview-refresh-note`，`data-reason` 区分正在刷新、有冲突等分支所有者、等有权的人打开）。 */
function refreshNote(reason: 'refreshing' | 'conflict' | 'waiting', text: string): HTMLElement {
  const node = element('span', text, 'text-base-content/80');
  node.dataset['testid'] = 'preview-refresh-note';
  node.dataset['reason'] = reason;
  return node;
}

/** 合并预览有冲突或检查不通过时的出路（AC#3），写在审核区；逐项的位置在「检查」页签。 */
function outlets(candidate: CandidateSummary): HTMLElement {
  const box = element('div', '', 'space-y-1 rounded-box border border-error/40 bg-error/10 px-3 py-2 text-sm');
  const line = (issue: 'conflict' | 'check', text: string) => {
    const node = element('p', text, 'break-words', true);
    node.dataset['testid'] = 'preview-outlet';
    node.dataset['issue'] = issue;
    box.append(node);
  };
  if (candidate.conflicts.length)
    line(
      'conflict',
      tx(
        '合并预览有 {v0} 处冲突：由分支所有者更新分支，或由分支所有者、有合并权的成员在「数据变更」里逐项选择处理方式',
        {
          v0: candidate.conflicts.length
        }
      )
    );
  if (candidate.checks.length)
    line(
      'check',
      tx('合并预览有 {v0} 项检查不通过：由分支所有者到实体页修改、推送后重新生成合并预览', {
        v0: candidate.checks.length
      })
    );
  return box;
}

/**
 * 批准当前合并预览的停用原因（ADMIN-US-262 步骤三）：预览待刷新（没有当前的预览）、还有冲突、检查不通过；本人合格的阶段的前置都还没完成
 * 时是 `stage-waiting`（ADMIN-US-263 步骤二，同服务端以 `stage` 拒绝）。
 *
 * @param candidate - 当前的合并预览；预览待刷新时为 null
 * @param waiting - 本人合格的阶段都在等前置阶段完成
 * @returns 原因码；可以批准时为 null
 */
function approveGate(candidate: CandidateSummary | null, waiting: boolean): GateCode | null {
  if (!candidate) return 'preview-stale';
  if (candidate.conflicts.length) return 'conflicts';
  if (candidate.checks.length) return 'checks';
  return waiting ? 'stage-waiting' : null;
}

/** 拦截项所在之处与对应的原因码：退回修改、讨论各一个，按先后取第一个有拦截项的地方。 */
const placeGates: readonly (readonly [BlockerPlace, GateCode, GateCode])[] = [
  ['here', 'blockers', 'threads'],
  ['branch', 'branch-blockers', 'branch-threads'],
  ['origin', 'origin-blockers', 'origin-threads']
];
/**
 * 合并到主干的停用原因：同批准的前三项，另有未解除的退回修改与未处理的必须处理讨论（AC#4），两者按分支连同来源链判定（AC#13、AC#14）——
 * 退回修改先于讨论（同服务端的拒绝次序），各自在这一条上的先于同一条分支另一条上的、再先于另存前的原分支上的。来源链过长（超过深度上限，
 * RV-01a239c809df74599b501219fa5b274d）排在这两者之前，同服务端以 `limit` 拒绝的次序。缺有效批准不在这里拦，由服务端写明原因（合并条件清单归
 * ADMIN-US-263）。
 */
function mergeGate(
  pr: PullRequest,
  detail: PullRequestDetail,
  candidate: CandidateSummary,
  current: boolean
): GateCode | null {
  const first = approveGate(current ? candidate : null, false);
  if (first) return first;
  if (detail.governance.lineageTooLong) return 'lineage-limit';
  const { blockers, threads, requests } = detail.governance;
  const reviewPlaces = new Set(blockers.map(blocker => placeOf(pr, requests, blocker.prId)));
  const threadPlaces = new Set(threads.map(thread => placeOf(pr, requests, thread.prId)));
  const review = placeGates.find(([place]) => reviewPlaces.has(place));
  if (review) return review[1];
  return placeGates.find(([place]) => threadPlaces.has(place))?.[2] ?? null;
}

/**
 * 做不了时保留、可聚焦的入口（写法同「我的修改」页的主动作）：`aria-disabled`，原因写在入口下方并经 `aria-describedby` 读出，原因码记在
 * `data-disabled-reason`，点击不执行。可以做时就是普通按钮。
 *
 * @returns 按钮，以及停用时写在下方的原因
 */
function gatedButton(
  text: string,
  action: () => Promise<unknown>,
  gate: GateCode | null,
  options: ButtonOptions & { testid: string },
  params: Readonly<Record<string, string>> = {}
): [HTMLButtonElement] | [HTMLButtonElement, HTMLElement] {
  const node = button(text, () => (gate ? undefined : action()), false, options);
  if (!gate) return [node];
  const said = tx(gateTexts[gate], params);
  const reason = element('p', said, 'text-xs text-base-content/70', true);
  reason.id = `${options.testid}-reason`;
  reason.dataset['testid'] = `${options.testid}-reason`;
  reason.dataset['code'] = gate;
  node.setAttribute('aria-disabled', 'true');
  node.setAttribute('aria-describedby', reason.id);
  node.dataset['disabledReason'] = gate;
  node.title = said;
  node.classList.add('btn-disabled', 'pointer-events-auto');
  return [node, reason];
}

/**
 * 批准已计入别的阶段时阶段行上的说明（ADMIN-US-263 AC#4 配置四），按改计入的出路（`approval.ts` 的 `reassignment()`）：他现在再批准一次即可、
 * 要那个阶段另有一名合格成员先批准，或照做也改不过来（那个阶段还差不止一人、没有别的合格成员、这一阶段另有前置没完成）时只写已计入哪个阶段。
 */
const reassignmentTexts: Readonly<Record<Reassignment | 'none', string>> = {
  reapprove: '{v0} 的批准已计入「{v1}」：{v0} 再批准一次即改计入这一阶段',
  another: '{v0} 的批准已计入「{v1}」：「{v1}」另有一名合格成员批准之后，{v0} 再批准一次即改计入这一阶段',
  none: '{v0} 的批准已计入「{v1}」'
};
/** 不合格原因的说明文案（中文原文）。 */
const ineligibleTexts: Readonly<Record<ReviewIneligible, string>> = {
  author: '不能审核自己的变更请求',
  'not-assigned': '你不在任何审批阶段的审核人名单里',
  'manual-value': '你在当前合并预览上手动填写过取值，不能批准它'
};
/**
 * 有审核权但不合格时的说明（ADMIN-US-242，C08「对不合格者写明原因」）：作者与不在名单内的人批准与退回修改都不出现，在当前合并预览上
 * 手动填写过取值的人只有退回修改（ADMIN-US-263 AC#7），写明为什么。
 */
function ineligibleNote(reason: ReviewIneligible): HTMLElement {
  const node = element('p', ineligibleTexts[reason], 'rounded-box bg-base-200 px-3 py-2 text-sm text-base-content/70');
  node.setAttribute('role', 'note');
  node.dataset['testid'] = 'pr-review-ineligible';
  node.dataset['reason'] = reason;
  return node;
}
