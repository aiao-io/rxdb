/**
 * 工作台的概览（ADMIN-US-247，`/dashboard`）：协作包里的一份原生 DOM，约定同 `mountBranches()`——自己订阅、自己重绘，返回卸载函数；三端
 * 由同一个工作台宿主挂它（路由清单的 `dashboard` 段）。
 *
 * @remarks
 * 只有分支状态四项（`dashboard-sync-status`，每项 `dashboard-sync-item` 带 `data-item`：`branch`、`pushable`、`pullable`、
 * `pending-review`）。不自己发请求、不另算口径：取同步工作台内核的当前分支、↑N、↓N 与上次检查时间，待我审核取变更请求收件箱
 * （ADMIN-US-265，`pendingReviewCount()`），点开进入变更请求列表的「待我审核」分组（`/pulls?group=review`）。离线时待拉取与待我审核
 * 显示上次读到的值并标明离线。按 2026-12-11 拍板删去按实体的记录数统计卡与快捷操作，概览不再读各实体的计数。
 * 页面不写自己的「概览」标题（2026-12-08 用户拍板：外壳页签栏已经有「概览」，页内再写一遍是重复）。
 */
import { changeRequestsPath } from './change-request-path.js';
import { element, userElement } from './elements.js';
import { dateTime } from './format.js';
import { myChangesPath } from './my-changes.js';
import { tx, useTranslation, type Translate } from './translate.js';

/** 概览读的数据。 */
export interface WorkbenchDashboardData {
  /** 当前分支名；在主干上为 null */
  readonly branch: string | null;
  /** ↑N */
  readonly pushable: number;
  /** ↓N；尚未检查为 null */
  readonly pullable: number | null;
  /** ↓N 上次从服务端取得的时间 */
  readonly checkedAt: number | null;
  /** 待我审核的条数；还没读到为 null */
  readonly pendingReview: number | null;
  /** 「待我审核」一项随功能权限表的「浏览变更请求」行显隐 */
  readonly reviewVisible: boolean;
  readonly online: boolean;
}

/** 挂载概览的选项。 */
export interface WorkbenchDashboardOptions {
  readonly data: () => WorkbenchDashboardData;
  readonly subscribe: (listener: () => void) => () => void;
  readonly navigate: (path: string) => void;
  readonly translate?: Translate;
  readonly subscribeLanguage?: (listener: () => void) => () => void;
}

/** 分支状态里的一项。 */
type StatusItem = 'branch' | 'pushable' | 'pullable' | 'pending-review';

/**
 * 挂载工作台的概览。
 *
 * @param host - 容器元素
 * @param options - 数据与导航
 * @returns 卸载函数：清空容器
 */
export function mountWorkbenchDashboard(host: HTMLElement, options: WorkbenchDashboardOptions): () => void {
  useTranslation(options.translate);
  let disposed = false;

  function render(): void {
    if (disposed) return;
    const data = options.data();
    const focused = host.querySelector<HTMLElement>(':focus')?.dataset['focusKey'];
    const page = element('div', '', 'flex flex-col gap-6 px-4 pt-4 md:px-6');
    page.dataset['testid'] = 'dashboard-page';
    page.append(statusSection(data));
    host.replaceChildren(page);
    if (focused) host.querySelector<HTMLElement>(`[data-focus-key="${focused}"]`)?.focus();
  }

  function statusSection(data: WorkbenchDashboardData): HTMLElement {
    const node = element('section', '', 'flex flex-col gap-3');
    node.dataset['testid'] = 'dashboard-sync-status';
    const list = element('div', '', 'grid gap-3 sm:grid-cols-2 xl:grid-cols-4');
    list.append(
      branchItem(data),
      linkItem('pushable', '未推送', tx('{v0} 条', { v0: data.pushable }), data.pushable, myChangesPath('changes'), []),
      pullableItem(data),
      ...(data.reviewVisible ? [reviewItem(data)] : [])
    );
    node.append(element('h2', '分支状态', 'text-base font-semibold'), list);
    return node;
  }
  function branchItem(data: WorkbenchDashboardData): HTMLElement {
    const node = shell('div', 'branch', '当前分支');
    node.append(
      data.branch === null ?
        element('span', '主干', 'text-lg font-semibold')
      : userElement('span', data.branch, 'text-lg font-semibold')
    );
    return node;
  }
  function pullableItem(data: WorkbenchDashboardData): HTMLElement {
    const value = data.pullable === null ? tx('尚未检查') : tx('{v0} 个版本', { v0: data.pullable });
    const extra = [
      ...(data.checkedAt === null ?
        []
      : [
          element('span', tx('上次检查：{v0}', { v0: dateTime(data.checkedAt) }), 'text-xs text-base-content/70', true)
        ]),
      ...offline(data)
    ];
    return linkItem('pullable', '待拉取', value, data.pullable, myChangesPath('history'), extra);
  }
  function reviewItem(data: WorkbenchDashboardData): HTMLElement {
    const value = data.pendingReview === null ? tx('尚未读到') : tx('{v0} 条', { v0: data.pendingReview });
    return linkItem(
      'pending-review',
      '待我审核',
      value,
      data.pendingReview,
      changeRequestsPath('review'),
      offline(data)
    );
  }
  function offline(data: WorkbenchDashboardData): HTMLElement[] {
    if (data.online) return [];
    const badge = element('span', '离线', 'badge badge-sm badge-warning badge-soft w-fit');
    badge.dataset['testid'] = 'dashboard-offline';
    return [badge];
  }
  function linkItem(
    item: StatusItem,
    label: string,
    value: string,
    count: number | null,
    path: string,
    extra: readonly HTMLElement[]
  ): HTMLElement {
    const node = shell('button', item, label);
    (node as HTMLButtonElement).type = 'button';
    node.classList.add('text-start', 'hover:bg-base-200');
    node.dataset['focusKey'] = `item-${item}`;
    if (count !== null) node.dataset['value'] = String(count);
    node.append(element('span', value, 'text-lg font-semibold', true), ...extra);
    node.addEventListener('click', () => options.navigate(path));
    return node;
  }

  render();
  const unsubscribe = options.subscribe(render);
  const unsubscribeLanguage = options.subscribeLanguage?.(render);
  return () => {
    disposed = true;
    unsubscribe();
    unsubscribeLanguage?.();
    host.replaceChildren();
  };
}

/** 分支状态里一项的外框与标签。 */
function shell(tag: 'div' | 'button', item: StatusItem, label: string): HTMLElement {
  const node = element(tag, '', 'flex flex-col gap-1 rounded-box border border-base-300 p-4');
  node.dataset['testid'] = 'dashboard-sync-item';
  node.dataset['item'] = item;
  node.append(element('span', label, 'text-sm text-base-content/70'));
  return node;
}
