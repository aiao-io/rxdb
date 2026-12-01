/**
 * 顶栏同步组（ADMIN-US-227）：一份原生 DOM，三端各用一个薄宿主挂到 `headerEnd`、排在账号菜单之前。
 *
 * @remarks
 * 组内自左向右：状态标识、「拉取」、「推送」，同步中心面板登记之后再加开关。不可用的按钮用 `aria-disabled` 保留焦点，
 * 经 `aria-describedby` 读出原因与下一步；点击时再按原因表判一次，被拦下不发请求、不计一轮。每轮结束（成功或失败）
 * `data-sync-round` 加一，并出一条带轮次号的结果提示，保留到下一轮开始或被关闭。折叠三级：视口宽不小于 1024 像素为 0，
 * 小于为 1（本故事的四个部件不变），外壳判为移动端（缺省不大于 768 像素）为 2：收成一个按钮，徽标为 ↑N 与 ↓N 之和。
 */
import { button, element } from './elements.js';
import type { SyncDisabledReason } from './sync-reasons.js';
import type { SyncWorkbench, SyncWorkbenchState } from './sync-workbench.js';
import { tx, useTranslation, type Translate } from './translate.js';

/** 折叠级别 1 的阈值：视口宽小于它即为级别 1（ADMIN-US-231 的面板宽窄阈值共用它）。 */
export const syncGroupCollapseWidth = 1024;

/** 外壳的移动端判定：三端宿主直接交 `workbenchShell.isMobile`（`ReadableStore<boolean>`）。 */
export interface MobileSignal {
  /** 当前是否为移动端 */
  readonly value: boolean;
  /** 订阅变化，返回取消订阅 */
  subscribe(listener: () => void): () => void;
}

/** 同步组读的内核成员。 */
export type SyncGroupSource = Pick<SyncWorkbench, 'state' | 'subscribe' | 'centerPanel'>;

/** 挂载同步组的选项，约定同 `mountAccount`。 */
export interface SyncGroupOptions {
  /** 内核；三端宿主传 `defaultSyncWorkbench()` */
  readonly workbench: SyncGroupSource;
  /** 应用的翻译函数 */
  readonly translate?: Translate;
  /** 订阅应用的语言切换 */
  readonly subscribeLanguage?: (listener: () => void) => () => void;
  /** 外壳的移动端判定；不传则不进入级别 2 */
  readonly mobile?: MobileSignal;
  /** 视口宽度的媒体查询（单测替身）；缺省 `window.matchMedia` */
  readonly matchMedia?: (query: string) => Pick<MediaQueryList, 'matches' | 'addEventListener' | 'removeEventListener'>;
}

let groupSequence = 0;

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
  const media = (options.matchMedia ?? window.matchMedia.bind(window))(
    `(max-width: ${syncGroupCollapseWidth - 0.02}px)`
  );
  let dismissedRound = 0;
  let expanded = false;
  let disposed = false;

  const level = (): 0 | 1 | 2 => {
    if (mobile?.value) return 2;
    return media.matches ? 1 : 0;
  };

  const render = () => {
    if (disposed) return;
    const state = workbench.state;
    const collapse = level();
    const keepFocus = focusedTestId(host);
    const group = element('div', '', 'flex items-center gap-1.5');
    group.dataset['testid'] = 'workbench-sync-group';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', tx('推送与拉取'));
    group.dataset['syncRound'] = String(state.round);
    group.dataset['collapse'] = String(collapse);
    const parts = [status(state), pullButton(state), pushButton(state), ...centerToggle(state), ...reasons(state)];
    if (collapse === 2) group.append(collapsed(state, parts));
    else group.append(...parts);
    const result = resultNotice(state);
    host.classList.add('relative');
    host.replaceChildren(group, ...(result ? [result] : []));
    if (keepFocus) host.querySelector<HTMLElement>(`[data-testid="${keepFocus}"]`)?.focus();
  };

  const status = (state: SyncWorkbenchState): HTMLElement => {
    const text =
      state.running ? '同步中'
      : state.online ? '在线'
      : '离线';
    const node = element('span', text, 'badge badge-ghost badge-sm whitespace-nowrap');
    node.dataset['testid'] = 'sync-status';
    node.setAttribute('role', 'status');
    return node;
  };

  /** 一个推拉按钮：停用时保留焦点并关联原因；点击时再按原因表判一次。 */
  const commandButton = (
    testid: string,
    label: string,
    count: { readonly value: number | null; readonly testid: string },
    reason: SyncDisabledReason | null,
    run: () => Promise<void>,
    busy: boolean
  ): HTMLButtonElement => {
    const node = button(
      label,
      () => {
        const current =
          testid === 'sync-push' ? workbench.state.pushDisabledReason : workbench.state.pullDisabledReason;
        if (!current) void run();
      },
      false,
      { tone: 'ghost', icon: testid === 'sync-push' ? 'cloud-upload' : 'cloud-download' }
    );
    node.dataset['testid'] = testid;
    if (busy) node.append(element('span', '', 'loading loading-spinner loading-xs'));
    if (count.value) {
      const badge = element('span', String(count.value), 'badge badge-primary badge-sm', true);
      badge.dataset['testid'] = count.testid;
      node.append(badge);
    }
    if (reason) {
      node.setAttribute('aria-disabled', 'true');
      node.setAttribute('aria-describedby', `${id}-${testid}-reason`);
      node.title = reasonText(reason);
      node.classList.add('btn-disabled', 'pointer-events-auto');
    }
    return node;
  };

  const pullButton = (state: SyncWorkbenchState) =>
    commandButton(
      'sync-pull',
      '拉取',
      { value: state.pullable, testid: 'sync-pullable-count' },
      state.pullDisabledReason,
      () => workbench.state.pull(),
      state.running === 'pull'
    );

  const pushButton = (state: SyncWorkbenchState) =>
    commandButton(
      'sync-push',
      '推送',
      { value: state.pushable, testid: 'sync-pushable-count' },
      state.pushDisabledReason,
      () => workbench.state.push(),
      state.running === 'push'
    );

  /** 原因文本：读屏经 `aria-describedby` 读出，视觉上隐藏。 */
  const reasons = (state: SyncWorkbenchState): HTMLElement[] =>
    (
      [
        ['sync-pull', state.pullDisabledReason],
        ['sync-push', state.pushDisabledReason]
      ] as const
    ).flatMap(([testid, reason]) => {
      if (!reason) return [];
      const node = element('span', reasonText(reason), 'sr-only', true);
      node.id = `${id}-${testid}-reason`;
      return [node];
    });

  const centerToggle = (state: SyncWorkbenchState): HTMLElement[] => {
    const panel = workbench.centerPanel;
    if (!panel) return [];
    const node = button('同步中心', () => workbench.state.toggleCenter(), false, {
      tone: 'ghost',
      icon: 'layout-dashboard'
    });
    node.dataset['testid'] = 'sync-center-toggle';
    node.setAttribute('aria-controls', panel.id);
    node.setAttribute('aria-expanded', String(state.centerOpen));
    return [node];
  };

  /** 级别 2：收成一个按钮，徽标为 ↑N 与 ↓N 之和（↓N 未知时只计 ↑N），展开后内部仍是同名标识。 */
  const collapsed = (state: SyncWorkbenchState, parts: HTMLElement[]): HTMLElement => {
    const wrapper = element('div', '', 'relative');
    const total = state.pushable + (state.pullable ?? 0);
    const pending =
      state.pullable === null ?
        tx('推送与拉取：待推送 {v0} 条记录，待拉取尚未检查', { v0: state.pushable })
      : tx('推送与拉取：待推送 {v0} 条记录，待拉取 {v1} 个版本', { v0: state.pushable, v1: state.pullable });
    const toggle = button(
      '推送与拉取',
      () => {
        expanded = !expanded;
        render();
      },
      false,
      { tone: 'ghost', icon: 'refresh-cw', iconOnly: true }
    );
    toggle.dataset['testid'] = 'sync-collapsed';
    toggle.setAttribute('aria-label', pending);
    toggle.setAttribute('aria-expanded', String(expanded));
    if (total > 0) toggle.append(element('span', String(total), 'badge badge-primary badge-sm', true));
    wrapper.append(toggle);
    if (expanded) {
      const panel = element(
        'div',
        '',
        'absolute right-0 top-full z-50 mt-1 flex items-center gap-1.5 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg'
      );
      panel.append(...parts);
      wrapper.append(panel);
    }
    return wrapper;
  };

  /** 本轮的结果提示：保留到下一轮开始或被关闭。 */
  const resultNotice = (state: SyncWorkbenchState): HTMLElement | undefined => {
    const result = state.lastResult;
    if (!result || state.running || result.round <= dismissedRound) return undefined;
    // 浮在同步组下方（不占顶栏一行的宽度）：结果文字可能很长，放进顶栏的弹性行会把其他部件挤出视口
    const node = element(
      'div',
      '',
      `alert alert-soft absolute right-0 top-full z-40 mt-1 flex w-80 max-w-[calc(100vw-2rem)] items-start gap-2 text-sm shadow-lg ${result.kind === 'success' ? 'alert-success' : 'alert-error'}`
    );
    node.dataset['testid'] = 'sync-result';
    node.dataset['source'] = `sync-round-${result.round}`;
    node.dataset['kind'] = result.kind;
    if (result.branchHead) node.dataset['branchHead'] = result.branchHead;
    node.setAttribute('role', result.kind === 'success' ? 'status' : 'alert');
    node.append(element('span', result.message, 'min-w-0 flex-1', true));
    const close = button(
      '关闭',
      () => {
        dismissedRound = result.round;
        render();
      },
      false,
      { tone: 'ghost', size: 'xs', icon: 'x', iconOnly: true }
    );
    node.append(close);
    return node;
  };

  const unsubscribe = workbench.subscribe(render);
  const unsubscribeMobile = mobile?.subscribe(render);
  media.addEventListener('change', render);
  const unsubscribeLanguage = options.subscribeLanguage?.(render);
  render();
  return () => {
    disposed = true;
    unsubscribe();
    unsubscribeMobile?.();
    media.removeEventListener('change', render);
    unsubscribeLanguage?.();
    host.replaceChildren();
  };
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
