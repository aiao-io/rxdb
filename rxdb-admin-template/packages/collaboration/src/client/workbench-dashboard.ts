/**
 * 工作台的概览（ADMIN-US-247，`/dashboard`）：协作包里的一份原生 DOM，约定同 `mountBranches()`——自己订阅、自己重绘，返回卸载函数；三端
 * 由同一个工作台宿主挂它（路由清单的 `dashboard` 段）。
 *
 * @remarks
 * 两块：按实体的记录数统计卡（`dashboard-metrics`，每张 `dashboard-metric-card`，卡片区写明「当前分支」`dashboard-metrics-scope`），与分支
 * 状态四项（`dashboard-sync-status`，每项 `dashboard-sync-item` 带 `data-item`：`branch`、`pushable`、`pullable`、`pending-review`）。
 * 统计卡是当前分支工作树的记录数，含未推送的修改，与主干不同是预期；只列侧栏出现的实体。分支状态不自己发请求、不另算口径：取同步
 * 工作台内核的当前分支、↑N、↓N 与上次检查时间，待我审核取变更请求收件箱（ADMIN-US-265，`pendingReviewCount()`），点开进入变更请求页的「待我审核」分组（`/changes?group=review`）。
 * 离线时待拉取与待我审核显示上次读到的值并标明离线。工作台的概览不显示操作级的「最近活动」（主干的变化在历史页，推拉记录在「我的修改」页）。
 */
import { Subscription, type Observable } from 'rxjs';
import { changeRequestsPath } from './change-request-path.js';
import { element, userElement } from './elements.js';
import { dateTime } from './format.js';
import { entityText } from './labels.js';
import { myChangesPath } from './my-changes.js';
import { workbenchPath } from './space-directory.js';
import { tx, useTranslation, type Translate } from './translate.js';
import { entityPagePath, type WorkbenchEntity } from './workbench-overview.js';

/** 概览读的数据。 */
export interface WorkbenchDashboardData {
  /** 出现的实体；工作台副本还没打开时为 null */
  readonly entities: readonly WorkbenchEntity[] | null;
  /** 正在为搜索建立索引（带搜索插件的副本连接中） */
  readonly indexing: boolean;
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
  /** 快捷操作里的「备份」随功能权限表的「备份」行显隐（ADMIN-US-268 的导出页） */
  readonly backupVisible: boolean;
  readonly online: boolean;
}

/** 快捷操作里宿主给出的一个入口（如样例应用的「管理资产」）：文案已按当前语言翻译，地址是站点根下的工作台页面。 */
export interface DashboardLink {
  readonly label: string;
  readonly path: string;
}

/** 挂载概览的选项。 */
export interface WorkbenchDashboardOptions {
  readonly data: () => WorkbenchDashboardData;
  /** 一个实体在当前分支上的记录数（随数据变化推送新值） */
  readonly count: (entity: WorkbenchEntity) => Observable<number>;
  /** 当前数据的位置键：变了即重新订阅各实体的计数（切换分支、拉取、更新分支、放弃修改） */
  readonly position: () => string;
  readonly subscribe: (listener: () => void) => () => void;
  readonly navigate: (path: string) => void;
  /** 宿主给出的快捷入口，排在「搜索记录」之前；每次重绘重新读取（语言切换后文案跟着换） */
  readonly links?: () => readonly DashboardLink[];
  readonly translate?: Translate;
  readonly subscribeLanguage?: (listener: () => void) => () => void;
}

/** 分支状态里的一项。 */
type StatusItem = 'branch' | 'pushable' | 'pullable' | 'pending-review';

/**
 * 挂载工作台的概览。
 *
 * @param host - 容器元素
 * @param options - 数据、计数、位置与导航
 * @returns 卸载函数：退订计数并清空容器
 */
export function mountWorkbenchDashboard(host: HTMLElement, options: WorkbenchDashboardOptions): () => void {
  useTranslation(options.translate);
  const counts = new Map<string, number>();
  let watched: { readonly key: string; readonly entities: readonly WorkbenchEntity[] | null } | null = null;
  const subscription = new Subscription();
  let counting = new Subscription();
  subscription.add(() => counting.unsubscribe());
  let disposed = false;

  /** 实体或位置变了：退订旧的计数，按此刻的实体重新订阅（同步推送的初值落进这一轮）。 */
  const watch = () => {
    const { entities } = options.data();
    const key = options.position();
    if (watched?.entities === entities && watched.key === key) return;
    watched = { key, entities };
    counting.unsubscribe();
    counts.clear();
    counting = new Subscription();
    for (const entity of entities ?? [])
      counting.add(
        options.count(entity).subscribe(value => {
          counts.set(keyOf(entity), value);
          render();
        })
      );
  };
  function render(): void {
    if (disposed) return;
    const data = options.data();
    const focused = host.querySelector<HTMLElement>(':focus')?.dataset['focusKey'];
    const page = element('div', '', 'flex flex-col gap-6');
    page.dataset['testid'] = 'dashboard-page';
    page.append(header(data), metrics(data), statusSection(data), quickActions(data));
    host.replaceChildren(page);
    if (focused) host.querySelector<HTMLElement>(`[data-focus-key="${focused}"]`)?.focus();
  }
  /** 标题与工作台副本的连接状态（副本打开即已连接）。 */
  function header(data: WorkbenchDashboardData): HTMLElement {
    const node = element('div', '', 'flex flex-wrap items-center justify-between gap-3');
    const status = element('span', data.entities ? '数据库已连接' : '正在连接数据库…', 'text-sm text-base-content/70');
    status.dataset['testid'] = 'dashboard-connection-status';
    status.setAttribute('role', 'status');
    node.append(element('h1', '概览', 'text-xl font-semibold'), status);
    return node;
  }
  /** 统计卡之下的记录总数与空态：各实体的计数都到齐之后才给出。 */
  function totals(entities: readonly WorkbenchEntity[]): HTMLElement[] {
    const values = entities.map(entity => counts.get(keyOf(entity)));
    if (values.some(value => value === undefined)) return [];
    const total = values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
    const line = element('p', tx('记录总数：{v0}', { v0: total }), 'text-sm text-base-content/70', true);
    line.dataset['testid'] = 'dashboard-total';
    if (total > 0) return [line];
    const empty = element('section', '', 'flex flex-col gap-2 rounded-box bg-base-200 p-5');
    empty.dataset['testid'] = 'dashboard-empty';
    empty.append(
      element('h2', '当前分支还没有记录', 'font-semibold'),
      element('p', '在实体页用「+ 新增」录入，统计卡会随数据变化自动更新', 'text-sm text-base-content/70')
    );
    return [line, empty];
  }
  /** 快捷操作：宿主给出的入口、「搜索记录」与「备份」（有备份权限时，ADMIN-US-268 的导出页）。 */
  function quickActions(data: WorkbenchDashboardData): HTMLElement {
    const node = element('section', '', 'flex flex-col gap-3');
    node.dataset['testid'] = 'dashboard-quick-actions';
    const row = element('div', '', 'flex flex-wrap gap-2');
    const entries = [
      ...(options.links?.() ?? []).map(link => ({ ...link, literal: true })),
      { label: '搜索记录', path: workbenchPath('search'), literal: false },
      ...(data.backupVisible ? [{ label: '备份', path: workbenchPath('backup'), literal: false }] : [])
    ];
    row.append(...entries.map(entry => quickLink(entry.label, entry.path, entry.literal)));
    node.append(element('h2', '快捷操作', 'text-base font-semibold'), row);
    return node;
  }
  function quickLink(label: string, path: string, literal: boolean): HTMLElement {
    const link = element('a', label, 'btn btn-sm', literal);
    link.href = path;
    link.dataset['focusKey'] = `quick-${path}`;
    link.addEventListener('click', event => {
      event.preventDefault();
      options.navigate(path);
    });
    return link;
  }
  function metrics(data: WorkbenchDashboardData): HTMLElement {
    const node = element('section', '', 'flex flex-col gap-3');
    node.dataset['testid'] = 'dashboard-metrics';
    const scope = element('p', '', 'text-sm text-base-content/70');
    scope.dataset['testid'] = 'dashboard-metrics-scope';
    scope.textContent = tx('当前分支（{v0}）的记录数，含未推送的修改', { v0: branchName(data) });
    node.append(element('h2', '记录数', 'text-base font-semibold'), scope);
    if (!data.entities) {
      node.append(opening(data));
      return node;
    }
    const grid = element('div', '', 'grid gap-3 sm:grid-cols-2 xl:grid-cols-3');
    grid.append(...data.entities.map(card));
    node.append(grid, ...totals(data.entities));
    return node;
  }
  function opening(data: WorkbenchDashboardData): HTMLElement {
    const box = element('div', '', 'flex flex-col gap-1');
    const line = element('p', '正在打开工作台副本…', 'text-sm text-base-content/70');
    line.dataset['testid'] = 'dashboard-opening';
    line.setAttribute('role', 'status');
    box.append(line);
    if (data.indexing) {
      const indexing = element('p', '正在为搜索建立索引，完成后即可搜索', 'text-sm text-base-content/70');
      indexing.dataset['testid'] = 'search-indexing';
      box.append(indexing);
    }
    return box;
  }
  function card(entity: WorkbenchEntity): HTMLElement {
    const value = counts.get(keyOf(entity));
    const node = element('button', '', 'card card-border bg-base-100 text-start hover:bg-base-200');
    node.type = 'button';
    node.dataset['testid'] = 'dashboard-metric-card';
    node.dataset['entity'] = keyOf(entity);
    node.dataset['focusKey'] = `card-${keyOf(entity)}`;
    if (value !== undefined) node.dataset['count'] = String(value);
    const body = element('span', '', 'card-body gap-1 p-4');
    body.append(
      element('span', tx(entityText(entity.name)), 'text-sm text-base-content/70', true),
      element('span', value === undefined ? '…' : tx('{v0} 条', { v0: value }), 'text-2xl font-semibold', true)
    );
    node.append(body);
    node.addEventListener('click', () => options.navigate(entityPagePath(entity)));
    return node;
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
    return linkItem('pending-review', '待我审核', value, data.pendingReview, changeRequestsPath('review'), offline(data));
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
  function branchName(data: WorkbenchDashboardData): string {
    return data.branch ?? tx('主干');
  }
  watch();
  render();
  const unsubscribe = options.subscribe(() => {
    watch();
    render();
  });
  const unsubscribeLanguage = options.subscribeLanguage?.(render);
  return () => {
    disposed = true;
    unsubscribe();
    unsubscribeLanguage?.();
    subscription.unsubscribe();
    host.replaceChildren();
  };
}

/** 实体的键：`命名空间/实体名`。 */
const keyOf = (entity: Pick<WorkbenchEntity, 'namespace' | 'name'>): string => `${entity.namespace}/${entity.name}`;

/** 分支状态里一项的外框与标签。 */
function shell(tag: 'div' | 'button', item: StatusItem, label: string): HTMLElement {
  const node = element(tag, '', 'flex flex-col gap-1 rounded-box border border-base-300 p-4');
  node.dataset['testid'] = 'dashboard-sync-item';
  node.dataset['item'] = item;
  node.append(element('span', label, 'text-sm text-base-content/70'));
  return node;
}
