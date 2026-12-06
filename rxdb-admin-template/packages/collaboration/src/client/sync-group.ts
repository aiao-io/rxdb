/**
 * 顶栏同步组（ADMIN-US-227，D-26 改写）：一份原生 DOM，三端各用一个薄宿主挂到 `headerEnd`、排在账号菜单之前。
 *
 * @remarks
 * 组内是唯一的同步按钮 `sync-action` 与它旁边的下拉开关 `sync-action-menu`；状态标识与上次检查时间在底部状态栏
 * （`sync-status.ts`，ADMIN-US-249 候选阶段 D 同批改挂）。
 * 按钮照 GitHub Desktop 先拉取：有待拉取的版本时为「拉取 ↓M」并一并显示 ↑N，只有未推送的修改时为「推送 ↑N」（点它打开推送
 * 确认条），都没有时为「已是最新」并显示上次检查时间（点它检查一次）；`data-action` 取 `pull`、`push`、`check`。下拉里只有
 * 「检查更新」（`sync-check`）。不可用的按钮用 `aria-disabled` 保留焦点，经 `aria-describedby` 读出原因与下一步；点击时再按
 * 原因表判一次，被拦下不发请求、不计一轮；进行中另带 `aria-busy="true"`。每轮结束（成功或失败）`data-sync-round` 加一，并出一条
 * 带轮次号的结果提示，保留到下一轮开始或被关闭。外壳判为移动端时按钮只显示图标与徽标，可访问名称带单位读出待推送与待拉取。
 * 当前分支分叉时（原因码 `diverged`，ADMIN-US-232），按钮旁给出前往「我的修改」页需要处理的入口 `sync-attention-link`；结果不确定的
 * 请求随 D-29 不停用按钮，也不给这个入口。
 * 恢复联网之后的联网提示 `sync-reconnect`（ADMIN-US-252）与结果提示在同一区域、排在它之后：不是一轮，不带轮次。
 * 更新分支的结果提示 `branch-update-result`（ADMIN-US-256）同样不是一轮：比上一轮的结果新，显示时遮住它。
 */
import { branchUpdateResult, type BranchUpdateResult, type UpdateProblem } from './branch-update.js';
import { button, element, withUserContent } from './elements.js';
import { relativeTime, timeElement, versionTitle } from './format.js';
import { hintNode } from './hints.js';
import type { IconName } from './icons.js';
import { updatesPath } from './pull-summary.js';
import { quotaContactNode } from './quota-refusal.js';
import { recordListSearch } from './record-filter.js';
import { workbenchPath } from './space-directory.js';
import type { SyncDisabledReason } from './sync-reasons.js';
import type { SyncAction, SyncLanding, SyncPullDetail, SyncWorkbench, SyncWorkbenchState } from './sync-workbench.js';
import { tx, useTranslation, type Translate } from './translate.js';

/** 外壳的移动端判定：三端宿主直接交 `workbenchShell.isMobile`（`ReadableStore<boolean>`）。 */
export interface MobileSignal {
  /** 当前是否为移动端 */
  readonly value: boolean;
  /** 订阅变化，返回取消订阅 */
  subscribe(listener: () => void): () => void;
}

/** 同步组读的内核成员；联网提示（ADMIN-US-252）只有内核本身给，替身可以不给。 */
export type SyncGroupSource = Pick<SyncWorkbench, 'state' | 'subscribe'> &
  Partial<Pick<SyncWorkbench, 'reconnect' | 'dismissReconnect' | 'priorHistory'>>;

/** 挂载同步组的选项，约定同 `mountAccount`。 */
export interface SyncGroupOptions {
  /** 内核；三端宿主传 `defaultSyncWorkbench()` */
  readonly workbench: SyncGroupSource;
  /** 应用的翻译函数 */
  readonly translate?: Translate;
  /** 订阅应用的语言切换 */
  readonly subscribeLanguage?: (listener: () => void) => () => void;
  /** 外壳的移动端判定；不传则始终显示文字 */
  readonly mobile?: MobileSignal;
  /** 应用的路由导航（拉取结果的「查看本次更新」经它跳到实体页）；不给时不显示该入口 */
  readonly navigate?: (path: string) => void;
}

/** 同步按钮在各动作下的文字与图标。 */
const actionFaces: Readonly<Record<SyncAction, { readonly label: string; readonly icon: IconName }>> = {
  pull: { label: '拉取', icon: 'cloud-download' },
  push: { label: '推送', icon: 'cloud-upload' },
  check: { label: '已是最新', icon: 'check' }
};

let groupSequence = 0;

/**
 * 同步按钮此刻的停用原因：推送看推送的，拉取与检查更新看拉取的。
 *
 * @param state - 内核快照
 * @returns 停用原因；可用时为 null
 */
export function syncActionReason(
  state: Pick<SyncWorkbenchState, 'action' | 'pushDisabledReason' | 'pullDisabledReason'>
) {
  return state.action === 'push' ? state.pushDisabledReason : state.pullDisabledReason;
}

/**
 * 同步按钮的可访问名称：动作名加带单位的待推送与待拉取（紧凑形态下只剩图标与徽标，靠它读出）。
 *
 * @param state - 内核快照
 * @returns 已翻译的名称
 */
export function syncActionName(state: Pick<SyncWorkbenchState, 'action' | 'pushable' | 'pullable'>): string {
  const counts =
    state.pullable === null ?
      tx('待推送 {v0} 条记录，待拉取尚未检查', { v0: state.pushable })
    : tx('待推送 {v0} 条记录，待拉取 {v1} 个版本', { v0: state.pushable, v1: state.pullable });
  return tx('{v0}：{v1}', { v0: tx(actionFaces[state.action].label), v1: counts });
}

/**
 * 挂载顶栏同步组。
 *
 * @param host - 承载同步组的容器元素（外壳顶栏的扩展位）；卸载时清空
 * @param options - 内核、翻译、语言订阅与移动端判定
 * @returns 卸载函数
 */
export function mountSyncGroup(host: HTMLElement, options: SyncGroupOptions): () => void {
  useTranslation(options.translate);
  const { workbench, mobile } = options;
  const id = `sync-group-${++groupSequence}`;
  let dismissedRound = 0;
  let dismissedLanding: SyncLanding | null = null;
  let dismissedUpdate: BranchUpdateResult | null = null;
  let menuOpen = false;
  let disposed = false;
  // 展开下拉的那次点击冒泡到文档时开关已经重绘过，按事件本身认出来，不当成点在外面
  let toggling: Event | null = null;

  const render = () => {
    if (disposed) return;
    const state = workbench.state;
    const keepFocus = focusedTestId(host);
    const group = element('div', '', 'relative flex items-center gap-1.5');
    group.dataset['testid'] = 'workbench-sync-group';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', tx('推送与拉取'));
    group.dataset['syncRound'] = String(state.round);
    group.append(actionButton(state), ...checkedTime(state), menuToggle(), ...reasons(state), ...attentionLink(state));
    if (menuOpen) group.append(menu(state));
    const notices = [updateNotice(state) ?? landingNotice(state) ?? resultNotice(state), reconnectNotice(state)].filter(
      (node): node is HTMLElement => !!node
    );
    // 结果提示贴在同步组下方：放进一个参与布局的相对定位容器（宿主多是 `display: contents`，定位会落到整页，
    // 提示就跑到外壳之外、把页面撑高，底部状态栏随之离开窗口底边）
    const box = element('div', '', 'relative flex items-center');
    box.append(group);
    if (notices.length) {
      const stack = element(
        'div',
        '',
        'absolute right-0 top-full z-40 mt-1 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-1'
      );
      stack.append(...notices);
      box.append(stack);
    }
    host.replaceChildren(box);
    if (keepFocus) host.querySelector<HTMLElement>(`[data-testid="${keepFocus}"]`)?.focus();
  };

  /** 点同步按钮：再按原因表判一次，被拦下不调用命令。 */
  const run = () => {
    const state = workbench.state;
    if (syncActionReason(state)) return;
    if (state.action === 'push') {
      void state.push(() => host.querySelector<HTMLElement>('[data-testid="sync-action"]')?.focus());
      return;
    }
    void state[state.action]();
  };

  /** 唯一的同步按钮：文字（紧凑形态下只有图标）、↓M 与 ↑N 徽标、进行中标记与停用原因。 */
  const actionButton = (state: SyncWorkbenchState): HTMLButtonElement => {
    const compact = !!mobile?.value;
    const face = actionFaces[state.action];
    const node = button(face.label, run, false, {
      tone: 'ghost',
      icon: face.icon,
      iconOnly: compact,
      className: '[&>.loading-xs]:hidden'
    });
    node.dataset['testid'] = 'sync-action';
    node.dataset['action'] = state.action;
    node.setAttribute('aria-label', syncActionName(state));
    if (state.running) {
      node.setAttribute('aria-busy', 'true');
      const spinner = element('span', '', 'loading loading-spinner size-4');
      spinner.setAttribute('aria-hidden', 'true');
      node.firstElementChild?.replaceWith(spinner);
    }
    // 分批推送（ADMIN-US-229 AC#7）：正在传第几批、共几批
    if (state.uploadProgress) {
      const { done, total } = state.uploadProgress;
      const progress = element(
        'span',
        tx('第 {v0} 批，共 {v1} 批', { v0: Math.min(done + 1, total), v1: total }),
        'text-xs font-normal',
        true
      );
      progress.dataset['testid'] = 'sync-upload-progress';
      node.append(progress);
    }
    if (state.pullable) node.append(countBadge('↓', state.pullable, 'sync-pullable-count'));
    if (state.pushable) node.append(countBadge('↑', state.pushable, 'sync-pushable-count'));
    const checked = state.checkedAt === null ? null : tx('上次检查：{v0}', { v0: relativeTime(state.checkedAt) });
    if (state.checkedAt !== null && checked) {
      node.dataset['checkedAt'] = new Date(state.checkedAt).toISOString();
      node.setAttribute('aria-description', checked);
    }
    const reason = syncActionReason(state);
    if (reason) {
      node.setAttribute('aria-disabled', 'true');
      node.setAttribute('aria-describedby', `${id}-reason`);
      node.classList.add('btn-disabled', 'pointer-events-auto');
    }
    // 悬停提示：停用原因在前，上次检查时间在后（离线停用时两者都要看得到，ADMIN-US-230 AC#6）
    const tips = [...(reason ? [reasonText(reason)] : []), ...(checked ? [checked] : [])];
    if (tips.length) node.title = tips.join(' ');
    return node;
  };

  /**
   * 「已是最新」旁看得见的上次检查时间（紧凑形态下不显示）：放在按钮外、只给视觉，读屏从按钮的 aria-description 读到同一句；放进按钮里
   * 会让可见文字超出可访问名称（axe label-content-name-mismatch）。
   */
  const checkedTime = (state: SyncWorkbenchState): HTMLElement[] => {
    if (state.action !== 'check' || mobile?.value) return [];
    const time = element(
      'span',
      state.checkedAt === null ? '' : relativeTime(state.checkedAt),
      'w-[12ch] shrink-0 truncate text-xs text-base-content/70',
      true
    );
    if (state.checkedAt !== null) time.title = time.textContent ?? '';
    time.setAttribute('aria-hidden', 'true');
    time.dataset['testid'] = 'sync-checked-time';
    return [time];
  };

  /** 下拉开关：只有「检查更新」一项。 */
  const menuToggle = (): HTMLButtonElement => {
    const node = button('更多操作', () => toggle(!menuOpen), false, {
      tone: 'ghost',
      icon: 'chevron-down',
      iconOnly: true
    });
    node.dataset['testid'] = 'sync-action-menu';
    node.setAttribute('aria-haspopup', 'menu');
    node.setAttribute('aria-expanded', String(menuOpen));
    node.addEventListener('click', event => {
      toggling = event;
    });
    return node;
  };

  const menu = (state: SyncWorkbenchState): HTMLElement => {
    const list = element(
      'ul',
      '',
      'menu dropdown-content absolute right-0 top-full z-50 mt-1 w-56 rounded-box bg-base-100 p-1 shadow-lg'
    );
    list.setAttribute('role', 'menu');
    const li = element('li');
    li.setAttribute('role', 'none');
    const check = element('button', '检查更新');
    check.type = 'button';
    check.setAttribute('role', 'menuitem');
    check.dataset['testid'] = 'sync-check';
    const reason = state.pullDisabledReason;
    if (reason) {
      check.setAttribute('aria-disabled', 'true');
      check.setAttribute('aria-description', reasonText(reason));
      check.title = reasonText(reason);
    }
    check.addEventListener('click', () => {
      toggle(false, true);
      if (!workbench.state.pullDisabledReason) void workbench.state.check();
    });
    li.append(check);
    list.append(li);
    return list;
  };

  /** 展开或收起下拉；展开时焦点进第一项，收起时按需把焦点还给开关。 */
  const toggle = (next: boolean, focusToggle = false) => {
    menuOpen = next;
    render();
    if (menuOpen) host.querySelector<HTMLElement>('[data-testid="sync-check"]')?.focus();
    else if (focusToggle) host.querySelector<HTMLElement>('[data-testid="sync-action-menu"]')?.focus();
  };

  /**
   * 停用原因指向需要处理时（此分支已分叉，ADMIN-US-232）：前往「我的修改」页需要处理的入口。没有导航时不给。
   */
  const attentionLink = (state: SyncWorkbenchState): HTMLElement[] => {
    const code = syncActionReason(state)?.code;
    const navigate = options.navigate;
    if (!navigate || code !== 'diverged') return [];
    const node = button('前往需要处理', () => navigate(workbenchPath('my-changes')), false, {
      tone: 'ghost',
      size: 'xs',
      icon: 'triangle-alert'
    });
    node.dataset['testid'] = 'sync-attention-link';
    node.dataset['code'] = code;
    return [node];
  };

  /** 原因文本：读屏经 `aria-describedby` 读出，视觉上隐藏。 */
  const reasons = (state: SyncWorkbenchState): HTMLElement[] => {
    const reason = syncActionReason(state);
    if (!reason) return [];
    const node = element('span', reasonText(reason), 'sr-only', true);
    node.id = `${id}-reason`;
    return [node];
  };

  /** 本轮的结果提示：保留到下一轮开始或被关闭。 */
  const resultNotice = (state: SyncWorkbenchState): HTMLElement | undefined => {
    const result = state.lastResult;
    if (!result || state.running || result.round <= dismissedRound) return undefined;
    const node = floatingNotice(result.kind, [element('p', result.message, '', true)], () => {
      dismissedRound = result.round;
      render();
    });
    if (result.pull) node.firstElementChild!.append(...pullDetail(result.pull, options.navigate));
    // 超过配额或本人份额被拒（ADMIN-US-248 AC#5、AC#7）：按角色给出的联系对象
    if (result.quota) node.firstElementChild!.append(quotaContactNode(result.quota.contact));
    // 首次推送与首次拉取的说明（ADMIN-US-240）：追加在同一个活动区域里，只播报一次
    if (result.hint) {
      const hint = result.hint;
      node.firstElementChild!.append(hintNode(hint, () => workbench.state.dismissHint(hint.id)));
    }
    node.dataset['testid'] = 'sync-result';
    node.dataset['source'] = `sync-round-${result.round}`;
    node.dataset['kind'] = result.kind;
    if (result.branchHead) node.dataset['branchHead'] = result.branchHead;
    if (result.mainHead) node.dataset['mainHead'] = result.mainHead;
    return node;
  };

  /**
   * 合并之后的本机落地提示（ADMIN-US-235）：不是一轮，不带轮次；比上一轮的结果新，显示时遮住它，关闭时一并收起。保留到下一轮开始
   * （内核清掉）或被关闭。
   */
  const landingNotice = (state: SyncWorkbenchState): HTMLElement | undefined => {
    const landing = state.landing;
    if (!landing || landing === dismissedLanding) return undefined;
    const body = [element('p', landing.message, '', true), ...pullDetail(landing.pull, options.navigate)];
    const node = floatingNotice('success', body, () => {
      dismissedLanding = landing;
      dismissedRound = state.round;
      render();
    });
    node.dataset['testid'] = 'merge-landing-result';
    node.dataset['mainHead'] = landing.mainHead;
    return node;
  };

  /**
   * 更新分支的结果提示（ADMIN-US-256）：不是一轮，不带轮次；比上一轮的结果与落地提示新，显示时遮住它们，关闭时一并收起。完成时以 status、
   * 被定向检查拦下时以 alert 读出；被拒的每一项可经导航跳到那条记录所在实体页的记录清单（不给导航时没有这个按钮）。保留到下一轮开始
   * （内核清掉）或被关闭。已推送的分支更新完成时有「更新前的历史」（ADMIN-US-256 步骤三，AC#3），经内核打开原分支的只读历史；内核不给
   * 打开动作（替身）时没有这个按钮。
   */
  const updateNotice = (state: SyncWorkbenchState): HTMLElement | undefined => {
    const result = state.branchUpdate;
    if (!result || result === dismissedUpdate) return undefined;
    const navigate = options.navigate;
    const gotoRecord = navigate && ((problem: UpdateProblem) => goToRecord(problem, navigate));
    const priorHistory = options.workbench.priorHistory?.bind(options.workbench);
    return floatingNotice(
      result.outcome === 'done' ? 'success' : 'failure',
      [branchUpdateResult(result, { gotoRecord, priorHistory })],
      () => {
        dismissedUpdate = result;
        dismissedLanding = state.landing;
        dismissedRound = state.round;
        render();
      }
    );
  };

  /**
   * 联网提示（ADMIN-US-252）：写明当前分支待推送的项数，有待拉取的版本时再写一句；动作「拉取」（有待拉取的版本时）排在「推送」之前，
   * 推送打开确认条、不替用户执行。动作按各自的停用原因保留、可聚焦并读出原因。一轮进行中不显示；关闭按工作台记下。
   */
  const reconnectNotice = (state: SyncWorkbenchState): HTMLElement | undefined => {
    const notice = workbench.reconnect;
    if (!notice || state.running) return undefined;
    const lines = [
      element('p', '已恢复联网，修改没有自动推送', 'font-medium'),
      withUserContent('当前分支「{v0}」有 {v1} 项修改待推送', { v0: notice.branch, v1: notice.pushable }, 'v0', 'block')
    ];
    if (notice.pullable)
      lines.push(
        element(
          'p',
          tx(notice.local ? '主干有 {v0} 个新版本待拉取' : '有 {v0} 个新版本待拉取', { v0: notice.pullable }),
          '',
          true
        )
      );
    const actions = element('div', '', 'flex flex-wrap gap-1');
    if (notice.pullable) actions.append(noticeAction('拉取', 'sync-reconnect-pull', state.pullDisabledReason, 'pull'));
    actions.append(noticeAction('推送', 'sync-reconnect-push', state.pushDisabledReason, 'push'));
    const node = floatingNotice('info', [...lines, actions], () => workbench.dismissReconnect?.());
    node.dataset['testid'] = 'sync-reconnect';
    node.dataset['pushable'] = String(notice.pushable);
    node.dataset['pullable'] = String(notice.pullable);
    (node.lastElementChild as HTMLElement).dataset['testid'] = 'sync-reconnect-dismiss';
    return node;
  };

  /** 联网提示上的一个动作：停用时保留、可聚焦并读出原因，点击时再按原因判一次。 */
  const noticeAction = (
    label: string,
    testid: string,
    reason: SyncDisabledReason | null,
    command: 'pull' | 'push'
  ): HTMLButtonElement => {
    const node = button(
      label,
      () => {
        const current = workbench.state;
        const blocked = command === 'push' ? current.pushDisabledReason : current.pullDisabledReason;
        if (!blocked) void current[command]();
      },
      false,
      { tone: command === 'push' ? 'primary' : 'default', size: 'xs' }
    );
    node.dataset['testid'] = testid;
    if (!reason) return node;
    node.setAttribute('aria-disabled', 'true');
    node.setAttribute('aria-description', reasonText(reason));
    node.title = reasonText(reason);
    node.classList.add('btn-disabled', 'pointer-events-auto');
    return node;
  };

  /** 下拉里的键盘：Esc 收起并把焦点还给开关。 */
  const keys = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !menuOpen) return;
    event.preventDefault();
    toggle(false, true);
  };
  /** 点在下拉之外即收起。 */
  const outside = (event: Event) => {
    if (event === toggling) return;
    if (menuOpen && !(event.target instanceof Node && host.contains(event.target))) toggle(false);
  };

  const unsubscribe = workbench.subscribe(render);
  const unsubscribeMobile = mobile?.subscribe(render);
  const unsubscribeLanguage = options.subscribeLanguage?.(render);
  host.addEventListener('keydown', keys);
  host.ownerDocument.addEventListener('click', outside);
  render();
  return () => {
    disposed = true;
    unsubscribe();
    unsubscribeMobile?.();
    unsubscribeLanguage?.();
    host.removeEventListener('keydown', keys);
    host.ownerDocument.removeEventListener('click', outside);
    host.replaceChildren();
  };
}

/** 浮动提示的语气到样式：成功、失败与说明（联网提示）。 */
const noticeTones = { success: 'alert-success', failure: 'alert-error', info: 'alert-info' } as const;

/**
 * 浮在同步组下方的结果提示（不占顶栏一行的宽度：结果文字可能很长，放进顶栏的弹性行会把其他部件挤出视口）：正文在第一个子元素里，
 * 末尾是关闭按钮。
 */
function floatingNotice(
  tone: 'success' | 'failure' | 'info',
  body: readonly HTMLElement[],
  close: () => void
): HTMLElement {
  const node = element(
    'div',
    '',
    `alert alert-soft text-base-content flex w-full items-start gap-2 text-sm shadow-lg ${noticeTones[tone]}`
  );
  node.setAttribute('role', tone === 'failure' ? 'alert' : 'status');
  const content = element('div', '', 'min-w-0 flex-1 space-y-1');
  content.append(...body);
  node.append(content, button('关闭', close, false, { tone: 'ghost', size: 'xs', icon: 'x', iconOnly: true }));
  return node;
}

/** 跳到更新分支被拒的那条记录（ADMIN-US-256 AC#6）：落到那条记录所在的实体页、只列出它的记录清单。 */
function goToRecord(problem: UpdateProblem, navigate: (path: string) => void): void {
  navigate(
    `${workbenchPath(`entities/${problem.namespace}/${problem.entity}`)}${recordListSearch([problem.recordId])}`
  );
}

/** 计数徽标：方向箭头只作视觉提示（可访问名称里已有带单位的说法），数字带标识。 */
function countBadge(arrow: string, value: number, testid: string): HTMLElement {
  const badge = element('span', '', 'badge badge-primary badge-sm gap-0.5');
  badge.append(element('span', arrow, '', true));
  const count = element('span', String(value), '', true);
  count.dataset['testid'] = testid;
  badge.append(count);
  badge.setAttribute('aria-hidden', 'true');
  return badge;
}

/** 重绘前有焦点的部件，重绘后把焦点还给同名的新元素（键盘操作不因重绘丢焦点）。 */
function focusedTestId(host: HTMLElement): string | undefined {
  const active = host.ownerDocument.activeElement;
  return active instanceof HTMLElement && host.contains(active) ? active.dataset['testid'] : undefined;
}

/** 原因与下一步连成一句（中文用句号，英文由词条给出）。 */
function reasonText(reason: SyncDisabledReason): string {
  return tx('{v0}。{v1}', { v0: reason.reason, v1: reason.next });
}

/**
 * 拉取结果的摘要（ADMIN-US-230）：记录增删改条数、逐个主干版本（「合并：〈标题〉」、合并人与时间），超过上限时写明其余数量，
 * 以及「查看本次更新」。
 */
function pullDetail(pull: SyncPullDetail, navigate: ((path: string) => void) | undefined): HTMLElement[] {
  const counts = element(
    'p',
    tx('新增 {v0} 条、修改 {v1} 条、删除 {v2} 条记录', { v0: pull.added, v1: pull.modified, v2: pull.removed }),
    '',
    true
  );
  const list = element('ul', '', 'max-h-48 space-y-1 overflow-y-auto');
  for (const version of pull.versions) {
    const item = element('li', '', 'text-xs');
    item.dataset['testid'] = 'pull-version';
    item.dataset['versionId'] = version.id;
    if (version.authorId) item.dataset['authorId'] = version.authorId;
    if (version.parentId) item.dataset['parentId'] = version.parentId;
    const title = versionTitle(version.label);
    title.className = 'block font-medium';
    const meta = element('span', tx('{v0}：{v1}', { v0: version.label.role, v1: version.label.person }), '', true);
    item.append(title, meta, element('span', ' · ', '', true), timeElement(version.createdAt));
    list.append(item);
  }
  const parts: HTMLElement[] = [counts, list];
  if (pull.more) parts.push(element('p', tx('还有 {v0} 个版本，可在历史里查看', { v0: pull.more }), 'text-xs', true));
  if (navigate && pull.updated.size) {
    // 点的时候再读地址：提示打开期间用户可能已换到别的实体页
    const go = () => {
      const path = updatesPath(document.location.pathname, pull.updated);
      if (path) navigate(path);
    };
    const show = button('查看本次更新', go, false, { tone: 'ghost', size: 'xs' });
    show.dataset['testid'] = 'pull-show-updates';
    parts.push(show);
  }
  return parts;
}
