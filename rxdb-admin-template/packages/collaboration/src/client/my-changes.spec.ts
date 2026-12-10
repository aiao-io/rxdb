import type { CommitExchangeRecord } from '@aiao/rxdb-plugin-working-tree/exchange';
import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CollaborationError, type CommitSummary, type Permission } from '../model.js';
import { roleOf } from '../roles.js';
import { assetLabels, assetSchema } from '../schema.testing.js';
import { spaceFeatureState } from '../space-features.js';
import type { SyncActivity } from './activity-log.js';
import { attentionActions, type AttentionItem } from './attention.js';
import { useLabels } from './labels.js';
import { localCopyItem } from './local-copy-item.js';
import {
  mountMyChanges,
  myChangesPath,
  myChangesTabOf,
  myChangesVersionOf,
  type MyChangesController
} from './my-changes.js';
import type { PendingRequest } from './pending-requests.js';
import type { PendingRow } from './pending-rows.js';
import { requestPushBox, takePushBoxRequest } from './push-box-request.js';
import { syncDisabledReason, type SyncReasonState } from './sync-reasons.js';
import {
  syncActionOf,
  type SpaceAccessState,
  type SyncAttentionOutcome,
  type SyncBranch,
  type SyncPushOutcome,
  type SyncPushRequest,
  type SyncWorkbenchState
} from './sync-workbench.js';
import { MemoryTeamDatabase } from './team.testing.js';
import { testPointsKey } from './test-points.js';
import { useTranslation } from './translate.js';
import type { UsageItem } from './usage-view.js';

let window: Window;
beforeEach(() => {
  // 推送框的请求是全应用共用的一次性信号：别的用例发的不带进这一条
  takePushBoxRequest();
  window = new Window({ url: 'https://app.test/my-changes' });
  for (const name of ['document', 'HTMLElement', 'Node', 'KeyboardEvent'] as const) vi.stubGlobal(name, window[name]);
  vi.stubGlobal('window', window);
  window.HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  useLabels(assetLabels);
});
/** 本条用例挂过的页面：用例结束时卸载，别的用例发的推送框请求（全应用共用的信号）不会被上一条用例遗留的页面认领走。 */
const mounted: (() => void)[] = [];
afterEach(() => {
  for (const dispose of mounted.splice(0)) dispose();
  useTranslation(undefined);
  useLabels(undefined);
  vi.unstubAllGlobals();
});

type Unit = MemoryTeamDatabase['branches'] extends Map<string, { entries: (infer E)[] }> ? E : never;

/** 工作树里的一个条目（资产清单的命名空间）。 */
function entry(
  entity: string,
  entityId: string,
  operation: 'insert' | 'update' | 'delete',
  patch: object | null,
  inversePatch: object | null
): Unit {
  return {
    unitId: crypto.randomUUID(),
    transactionId: null,
    namespace: 'assets',
    entity,
    entityId,
    operation,
    origin: 'local',
    patch: patch as Record<string, unknown> | null,
    inversePatch: inversePatch as Record<string, unknown> | null
  } as Unit;
}

/** 新增 1 条、修改 1 条（先后保存了两个字段，平台合成一个条目）、删除 1 条（AC#3 的现场）。 */
const threeChanges = () => [
  entry('Asset', 'a1', 'insert', { name: '笔记本', purchasePrice: 5000 }, null),
  entry(
    'Asset',
    'a2',
    'update',
    { name: '显示器 27 寸', purchasePrice: 1800 },
    { name: '显示器', purchasePrice: 1500 }
  ),
  entry('AssetCategory', 'c1', 'delete', null, { name: '旧分类', description: '不用了' })
];

/** 内核快照的现场：停用原因的输入加 ↓N、分支、需要处理等。 */
interface Scene extends SyncReasonState {
  pullable: number | null;
  branch: SyncBranch | null;
  checkedAt: number | null;
  attention: readonly AttentionItem[];
  round: number;
  permissions: readonly Permission[];
  /** 持久存储的申请结果（ADMIN-US-234 AC#10）；还没申请过为 null */
  persisted: boolean | null;
  /** 超过阈值还没推送的修改（ADMIN-US-234 AC#8） */
  stale: { count: number; days: number; taskId: string } | null;
  /** 工作台已达配额 80% 的项（ADMIN-US-248 AC#4） */
  quotaNearLimit: readonly UsageItem[];
}

const baseScene: Scene = {
  online: true,
  sessionExpired: false,
  databaseOpen: true,
  grants: 'known',
  canEdit: true,
  role: 'editor',
  schema: 'ok',
  running: null,
  diverged: false,
  branchClosed: null,
  pushable: 3,
  pushed: true,
  pullable: 0,
  branch: { id: 'task-1', name: '调整报价', state: 'pushed', unpushed: 3, behind: 0 },
  checkedAt: Date.UTC(2026, 11, 2, 8, 0),
  attention: [],
  round: 0,
  permissions: ['read', 'edit'],
  persisted: null,
  stale: null,
  quotaNearLimit: []
};

/** 内核替身：快照按现场算（动作与停用原因用内核同一组函数），页底推送与重试是可检查的替身。 */
function fakeWorkbench(initial: Partial<Scene> = {}) {
  let scene: Scene = { ...baseScene, ...initial };
  const listeners = new Set<() => void>();
  const commands = { pull: vi.fn(async () => undefined), check: vi.fn() };
  const activity: SyncActivity[] = [];
  const state = (): SyncWorkbenchState =>
    Object.freeze({
      space: { teamId: 't1', appId: 'assets', name: '工作台' },
      branch: scene.branch,
      online: scene.online,
      session: 'active',
      running: scene.running,
      round: scene.round,
      pushable: scene.pushable,
      pushableByEntity: {},
      pullable: scene.pullable,
      checkedAt: scene.checkedAt,
      lastResult: null,
      landing: null,
      uploadProgress: null,
      hint: null,
      branchUpdate: null,
      attention: scene.attention,
      action: syncActionOf(scene.pullable, scene.pushable, scene.diverged, scene.localCopy?.pull),
      pushDisabledReason: syncDisabledReason('push', scene),
      pullDisabledReason: syncDisabledReason('pull', scene),
      mainAction: null,
      quotaNearLimit: scene.quotaNearLimit,
      pull: commands.pull,
      check: async () => undefined,
      dismissHint: () => undefined
    });
  const access = (): SpaceAccessState => ({
    space: null,
    status: scene.grants,
    permissions: scene.permissions,
    role: roleOf(scene.permissions),
    can: permission => scene.permissions.includes(permission as Permission),
    // 按功能判定（ADMIN-US-242）：与内核同一个纯函数
    feature: key => spaceFeatureState(key, { status: scene.grants, permissions: scene.permissions })
  });
  const workbench = {
    get state() {
      return state();
    },
    get access() {
      return access();
    },
    get persisted() {
      return scene.persisted;
    },
    get stale() {
      return scene.stale;
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    pushWith: vi.fn<(request: SyncPushRequest) => Promise<SyncPushOutcome>>(async () => 'done'),
    retryUpload: vi.fn(async () => undefined),
    activity: () => activity,
    attend: vi.fn<(item: AttentionItem, action: string, input?: { name?: string }) => Promise<SyncAttentionOutcome>>(
      async () => ({ kind: 'success', message: '已完成' })
    ),
    /** 本机副本条目上动作的停用原因（ADMIN-US-236，已翻译）；缺省都可用 */
    localCopyBlocked: vi.fn<(item: AttentionItem, action: string) => string | null>(() => null)
  };
  return {
    workbench,
    commands,
    activity,
    listeners,
    set(next: Partial<Scene>) {
      scene = { ...scene, ...next };
      for (const listener of [...listeners]) listener();
    }
  };
}

/** 控制器替身：团队库是内存桩，读取接口按范围给出版本。 */
class FakeController extends EventTarget {
  online = true;
  user = { id: 'u1', email: 'u1@example.com' };
  workspace = { teamId: 't1', appId: 'assets', name: '工作台' };
  database = new MemoryTeamDatabase({ userId: 'u1', teamId: 't1', appId: 'assets' });
  task: {
    context: { taskId: string };
    remoteHead: string;
    unpushed: number;
    saved: number;
    name?: string;
    nameSource?: string;
    registered?: boolean;
    base?: string;
  } | null = {
    context: { taskId: 'task-1' },
    remoteHead: 'remote-head',
    unpushed: 0,
    saved: 3
  };
  snapshot: {
    head: string;
    tasks: { id: string; head: string }[];
    members: { id: string; email: string }[];
    prs: { taskId: string; status: string }[];
  } | null = { head: 'main-head', tasks: [{ id: 'task-1', head: 'remote-head' }], members: [], prs: [] };
  mainHead = 'main-head';
  readonly history = vi.fn(
    async (_workspace: unknown, range: { head: string; until: string }, query: { before?: string; limit?: number }) =>
      this.pages(range, query)
  );
  readonly reader = { history: this.history };
  /** 各范围的版本（新的在前），按 `before` 与 `limit` 分页。 */
  versions = new Map<string, CommitSummary[]>();
  readonly discardDraft = vi.fn(async () => undefined);
  readonly openTask = vi.fn<(id: string) => Promise<void>>(async () => undefined);
  spaceLoading = false;
  readonly ensureSaved = vi.fn();
  readonly branchRows = vi.fn<(taskId: string) => Promise<PendingRow[]>>(async () => []);
  readonly reloadCopy = vi.fn(() => ({
    prepare: vi.fn(() => new Promise(() => undefined)),
    run: vi.fn(() => new Promise(() => undefined)),
    release: vi.fn(),
    abandon: vi.fn(),
    cancel: vi.fn(),
    acknowledge: vi.fn()
  }));
  readonly failure = vi.fn(async () => undefined);
  expired = false;
  /** 本机的待确认请求（ADMIN-US-232） */
  requests: PendingRequest[] = [];
  /** 历史页签的本分支与主干两组（ADMIN-US-258）：各位置已读到的版本历史，键是 `shared` 或 `task:<分支>`。 */
  histories = new Map<string, { commits: CommitSummary[]; hasEarlier: boolean }>();
  contents = new Map<string, unknown>();
  /** 功能权限（恢复到此版本，ADMIN-US-242）：缺省有编辑权 */
  restorable = true;
  readonly compareVersions = vi.fn(async () => ({ before: {}, after: {} }));
  readonly loadEarlierCommits = vi.fn(async () => undefined);
  readonly changeRequestOf = vi.fn(async (candidateId: string) => `pr-of-${candidateId}`);
  readonly restoreVersion = vi.fn(async () => undefined);
  pendingRequests() {
    return this.requests;
  }
  commitHistory(branch: { branch: 'shared' } | { taskId: string } | { prId: string }) {
    const key = 'taskId' in branch ? `task:${branch.taskId}` : 'shared';
    return this.histories.get(key) ?? { commits: [], hasEarlier: false };
  }
  versionFacts(commits: CommitSummary[]) {
    return new Map(commits.map(commit => [commit.id, { records: 1, origin: null }]));
  }
  commitContent(id: string) {
    return this.contents.get(id) ?? this.emptyContent(id);
  }
  feature(key: string) {
    return key === 'restore-version' && !this.restorable ?
        { state: 'hidden', reason: 'missing-permission' }
      : { state: 'available', reason: null };
  }
  loadedCommitContent(id: string) {
    return this.contents.get(id) ?? this.emptyContent(id);
  }
  schema() {
    return assetSchema;
  }
  teamDatabase() {
    return this.database;
  }
  localMainHead() {
    return this.mainHead;
  }
  uploadExpired() {
    return this.expired;
  }
  changed() {
    this.dispatchEvent(new Event('change'));
  }
  /** 没有专门给出内容的版本：按读到的摘要给一份没有改动的内容（历史页签默认选中最新的版本，详情会读它的内容） */
  private emptyContent(id: string) {
    const known = [...this.versions.values(), ...[...this.histories.values()].map(history => history.commits)]
      .flat()
      .find(commit => commit.id === id);
    return known ? { ...known, changes: [], records: {} } : undefined;
  }
  private pages(range: { head: string; until: string }, query: { before?: string; limit?: number }) {
    const all = this.versions.get(`${range.head}..${range.until}`) ?? [];
    const start = query.before ? all.findIndex(item => item.id === query.before) + 1 : 0;
    const commits = all.slice(start, start + (query.limit ?? 100));
    const more = start + commits.length < all.length;
    return { commits, nextBefore: more ? commits.at(-1)!.id : null };
  }
}

const version = (id: string, kind: 'merge' | 'normal', message: string, authorId = 'u2'): CommitSummary => ({
  id,
  parentIds: [],
  kind: kind as CommitSummary['kind'],
  authorId,
  message,
  createdAt: new Date(Date.UTC(2026, 11, 1, 9, 0)).toISOString()
});

function setup(
  options: {
    scene?: Partial<Scene>;
    entries?: Unit[];
    mobile?: boolean;
    tab?: 'changes' | 'history';
    controller?: (controller: FakeController) => void;
    /** 挂上三端路由桥的替身（站内跳转只换了查询时也通知） */
    route?: boolean;
  } = {}
) {
  const fake = fakeWorkbench(options.scene);
  const controller = new FakeController();
  controller.database.branches.get('main')!.entries.push(...(options.entries ?? threeChanges()));
  options.controller?.(controller);
  const host = document.createElement('div');
  document.body.append(host);
  const navigate = vi.fn<(path: string) => void>();
  const selectTab = vi.fn();
  const perform = vi.fn(async (work: () => Promise<unknown>) => {
    await work();
  });
  let compact = options.mobile ?? false;
  const mobileListeners = new Set<() => void>();
  const mobile = {
    get value() {
      return compact;
    },
    subscribe(listener: () => void) {
      mobileListeners.add(listener);
      return () => mobileListeners.delete(listener);
    }
  };
  // 路由桥的替身：位置是分区与查询，`go()` 像三端的路由桥那样换位置并通知（站内跳转不发 popstate）
  let location = { section: 'my-changes', search: window.location.search };
  const routeListeners = new Set<() => void>();
  const route = {
    current: () => location,
    subscribe(listener: () => void) {
      routeListeners.add(listener);
      return () => void routeListeners.delete(listener);
    }
  };
  const go = (section: string, search: string) => {
    location = { section, search };
    for (const listener of [...routeListeners]) listener();
  };
  const dispose = mountMyChanges(host, {
    workbench: fake.workbench,
    controller: controller as unknown as MyChangesController,
    perform,
    navigate,
    selectTab,
    tab: options.tab,
    mobile,
    ...(options.route ? { address: route } : {})
  });
  mounted.push(dispose);
  const q = (testid: string) => host.querySelector<HTMLElement>(`[data-testid="${testid}"]`);
  const all = (testid: string) => [...host.querySelectorAll<HTMLElement>(`[data-testid="${testid}"]`)];
  const settle = () => vi.waitFor(() => expect(host.querySelector('[data-loading]')).toBeNull());
  const setCompact = (next: boolean) => {
    compact = next;
    for (const listener of [...mobileListeners]) listener();
  };
  return {
    ...fake,
    controller,
    host,
    q,
    all,
    navigate,
    selectTab,
    perform,
    dispose,
    settle,
    setCompact,
    go,
    routeListeners
  };
}

/** 当前分支的分叉条目（ADMIN-US-232 的形状）。 */
function divergedItem(overrides: Partial<AttentionItem> = {}): AttentionItem {
  return {
    id: 'diverged:task-1',
    kind: 'diverged',
    branchId: 'task-1',
    branchName: '调整报价',
    createdAt: 1,
    reason: '这条分支在另一台设备上推送了 {v0} 个版本，本机也有 {v1} 项云端没有的修改',
    values: { v0: 1, v1: 3 },
    remote: { author: 'u2@example.com', at: Date.UTC(2026, 11, 1, 9, 0) },
    actions: [attentionActions.fork, attentionActions['discard-follow']],
    details: [{ label: '错误码', value: 'diverged' }],
    blocks: true,
    relatesTo: null,
    ...overrides
  };
}

/** 一条结果不确定的条目与它的待确认记录。 */
function uncertainOf(
  type: string,
  branchId: string | null,
  expired = false
): { item: AttentionItem; request: PendingRequest } {
  const operationId = `${type}-op`;
  const request: PendingRequest = {
    operationId,
    type,
    branchId,
    branchName: branchId ? '调整报价' : null,
    createdAt: 1,
    command: type === 'upload' ? null : { type, prId: 'pr-1', body: '看一下' },
    range: type === 'upload' ? { expectedHead: 'remote-head', head: 'v1' } : null,
    code: 'unavailable',
    missing: false
  };
  const item: AttentionItem = {
    id: `uncertain:${operationId}`,
    kind: 'uncertain',
    branchId,
    branchName: request.branchName,
    createdAt: 1,
    reason: '{v0}还没收到结果：可能已生效，也可能没有送到。确认结果，或按原请求重试',
    terms: { v0: type === 'upload' ? '推送' : '评论' },
    actions:
      expired ?
        [attentionActions.resend, attentionActions.abandon]
      : [attentionActions.confirm, attentionActions.retry],
    details: [{ label: '幂等键', value: operationId }],
    blocks: branchId !== null,
    relatesTo: null
  };
  return { item, request };
}

const press = (target: HTMLElement, key: string) =>
  target.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true }) as unknown as Event);

describe('「我的修改」页的结构（ADMIN-US-231）', () => {
  it('没有页头栏；需要处理在页签之上；默认在「修改」页签，左列表右详情；页底是说明框与按钮；没有勾选框与「提交」（AC#1）', async () => {
    const { q, all, host, settle } = setup({
      scene: {
        attention: [divergedItem()]
      }
    });
    await settle();
    const root = q('my-changes')!;
    expect(root.dataset['tab']).toBe('changes');
    expect(q('my-changes-header')).toBeNull();
    expect(q('my-changes-branch')).toBeNull();
    // 需要处理排在页签之上，数量等于条目数，逐条写明原因与出路
    const order = [...root.querySelectorAll('[data-testid="my-changes-attention"], [role="tablist"]')];
    expect(order.map(node => node.getAttribute('role') ?? 'attention')).toEqual(['attention', 'tablist']);
    expect(q('my-changes-attention-count')?.textContent).toBe('1');
    expect(q('attention-item')?.textContent).toContain('这条分支在另一台设备上推送了 1 个版本');
    expect(all('attention-action').map(node => node.dataset['action'])).toEqual(['fork', 'discard-follow']);
    expect(all('my-changes-tab').map(tab => [tab.dataset['tab'], tab.getAttribute('aria-selected')])).toEqual([
      ['changes', 'true'],
      ['history', 'false']
    ]);
    expect(all('my-changes-row')).toHaveLength(3);
    expect(q('my-changes-detail')).not.toBeNull();
    expect((q('my-changes-message') as HTMLTextAreaElement).value).toBe('资产：新增 1、修改 1；分类：删除 1');
    expect(q('my-changes-action')?.dataset['action']).toBe('push');
    expect(q('my-changes-discard')).not.toBeNull();
    expect(host.querySelector('input[type="checkbox"]')).toBeNull();
    expect([...host.querySelectorAll('button')].some(node => node.textContent?.includes('提交'))).toBe(false);
  });

  it('没有需要处理的条目时整块不出现，不再有空态横幅（2026-12-08 用户拍板）', async () => {
    const { q, settle } = setup();
    await settle();
    expect(q('my-changes-attention')).toBeNull();
  });

  it('修改页签按实体分组、一条记录一行，行上是记录显示名并标新增、修改或删除；组标题写明条数（AC#3）', async () => {
    const { all, settle } = setup();
    await settle();
    const rows = all('my-changes-row');
    expect(rows.map(row => [row.dataset['entity'], row.dataset['recordId'], row.dataset['operation']])).toEqual([
      ['Asset', 'a1', 'insert'],
      ['Asset', 'a2', 'update'],
      ['AssetCategory', 'c1', 'delete']
    ]);
    expect(rows.map(row => row.textContent)).toEqual(['笔记本新增', '显示器 27 寸修改', '旧分类删除']);
    const groups = [...document.querySelectorAll<HTMLElement>('[data-testid="my-changes-list"] [role="group"]')];
    expect(groups.map(group => group.querySelector('[role="presentation"]')?.textContent)).toEqual([
      '资产（2）',
      '分类（1）'
    ]);
  });
});

describe('左列表右详情（AC#11、AC#12）', () => {
  it('点修改那一行：右侧列出两个字段的标签与改前→改后，这一行标为选中，不跳转；点删除那一行：列出删除前的值，显示名不是链接（AC#11）', async () => {
    const { q, all, navigate, settle } = setup();
    await settle();
    all('my-changes-row')[1].click();
    const selected = all('my-changes-row').filter(row => row.getAttribute('aria-selected') === 'true');
    expect(selected.map(row => row.dataset['recordId'])).toEqual(['a2']);
    const fields = [...q('my-changes-detail')!.querySelectorAll<HTMLElement>('[data-testid="my-changes-field"]')];
    expect(fields.map(row => [...row.children].map(cell => cell.textContent))).toEqual([
      ['名称', '显示器', '显示器 27 寸'],
      ['购入价', '1500', '1800']
    ]);
    expect(q('my-changes-detail')?.querySelector('thead')?.textContent).toBe('字段改前改后');
    expect(navigate).not.toHaveBeenCalled();
    all('my-changes-row')[2].click();
    expect(q('my-changes-open')).toBeNull();
    expect(q('my-changes-detail')?.textContent).toContain('旧分类');
    const deleted = [...q('my-changes-detail')!.querySelectorAll('[data-testid="my-changes-field"]')];
    expect(deleted.map(row => [...row.children].map(cell => cell.textContent))).toEqual([
      ['说明', '不用了', '—'],
      ['名称', '旧分类', '—']
    ]);
  });

  it('新增与修改的记录显示名是链接：点它进入记录所在的实体页并只筛出这一条（AC#12）', async () => {
    const { q, all, navigate, settle } = setup();
    await settle();
    for (const [index, id] of [
      [0, 'a1'],
      [1, 'a2']
    ] as const) {
      all('my-changes-row')[index].click();
      const link = q('my-changes-open') as HTMLAnchorElement;
      expect(link.getAttribute('href')).toMatch(/^\/entities\/assets\/Asset\?filter=/);
      link.click();
      const path = navigate.mock.lastCall![0];
      const filter = JSON.parse(new URLSearchParams(path.split('?')[1]).get('filter')!);
      expect(filter.rules[0]).toEqual({ field: 'id', operator: 'in', value: [id] });
    }
    // 回到页面后清单不变
    expect(all('my-changes-row')).toHaveLength(3);
  });

  it('列表行可用方向键移动并选中，回车打开；只有一行在 Tab 序列里（AC#2、AC#16）', async () => {
    const { all, settle } = setup();
    await settle();
    expect(all('my-changes-row').map(row => row.tabIndex)).toEqual([0, -1, -1]);
    all('my-changes-row')[0].focus();
    press(all('my-changes-row')[0], 'ArrowDown');
    expect(document.activeElement?.getAttribute('data-record-id')).toBe('a2');
    expect(all('my-changes-row')[1].getAttribute('aria-selected')).toBe('true');
    press(all('my-changes-row')[1], 'End');
    expect(document.activeElement?.getAttribute('data-record-id')).toBe('c1');
    expect(all('my-changes-row').map(row => row.tabIndex)).toEqual([-1, -1, 0]);
  });
});

describe('页底的推送与拉取（ADMIN-US-229 落在本页；AC#2、AC#17）', () => {
  it('与顶栏同一个判定：有待拉取时是「拉取」并显示 ↓M 与 ↑N，点它执行拉取；拉取完成后变为推送（AC#2）', async () => {
    const { q, commands, set, settle } = setup({ scene: { pullable: 1, pushable: 2 } });
    await settle();
    const action = q('my-changes-action')!;
    expect(action.dataset['action']).toBe('pull');
    expect(q('my-changes-pullable-count')?.textContent).toBe('1');
    expect(q('my-changes-pushable-count')?.textContent).toBe('2');
    expect(action.getAttribute('aria-label')).toBe('拉取：待推送 2 条记录，待拉取 1 个版本');
    action.click();
    await vi.waitFor(() => expect(commands.pull).toHaveBeenCalledOnce());
    set({ pullable: 0, round: 1 });
    expect(q('my-changes-action')?.dataset['action']).toBe('push');
    expect(q('my-changes-action')?.textContent).toContain('推送');
  });

  it('没有修改、也没有待拉取的版本：推送保留、可聚焦，经 aria-describedby 读出没有可推送的修改（与原因表同一条）（AC#2、AC#17）', async () => {
    const { q, workbench, settle } = setup({ scene: { pullable: 0, pushable: 0 }, entries: [] });
    await settle();
    const action = q('my-changes-action') as HTMLButtonElement;
    expect(action.dataset['action']).toBe('push');
    expect(action.getAttribute('aria-disabled')).toBe('true');
    expect(action.disabled).toBe(false);
    action.focus();
    expect(document.activeElement).toBe(action);
    const reason = document.getElementById(action.getAttribute('aria-describedby')!);
    expect(reason?.textContent).toBe('没有可推送的修改。保存修改后可推送');
    expect(reason?.dataset['code']).toBe('nothing-to-push');
    action.click();
    expect(workbench.pushWith).not.toHaveBeenCalled();
    expect(q('my-changes-empty')?.textContent).toContain('没有未推送的修改');
    expect(q('my-changes-discard')).toBeNull();
  });

  it('不弹确认条：用说明框里的说明与渲染清单时的捕获位推送；页底写明推送到哪条分支、谁能看到（AC#17）', async () => {
    const { q, workbench, settle } = setup();
    await settle();
    expect(q('my-changes-destination')?.textContent).toBe(
      '推送到分支「调整报价」，工作台里有查看权的成员都能看到；主干不变'
    );
    const message = q('my-changes-message') as HTMLTextAreaElement;
    message.value = '调整报价';
    message.dispatchEvent(new window.Event('input') as unknown as Event);
    q('my-changes-action')!.click();
    await vi.waitFor(() => expect(workbench.pushWith).toHaveBeenCalledOnce());
    const request = workbench.pushWith.mock.calls[0][0];
    expect(request.message).toBe('调整报价');
    expect(request.captured).toMatchObject({ entryCount: 3 });
    expect(document.querySelector('[data-testid="push-confirm"]')).toBeNull();
  });

  it('推送之前要看到的几句（原推送确认条里的）写在推送按钮之前：工作台已达配额 80% 的项、分支有审核中的变更请求（ADMIN-US-248 AC#4、ADMIN-US-262 AC#5）', async () => {
    const { q, all, controller, set, settle } = setup({
      scene: { quotaNearLimit: [{ item: 'versions', used: 8, quota: 10, percent: 80, nearLimit: true }] }
    });
    await settle();
    expect(q('my-changes-review')).toBeNull();
    expect(q('my-changes-batches')).toBeNull();
    expect(all('my-changes-quota-hint').map(hint => [hint.dataset['item'], hint.textContent])).toEqual([
      ['versions', '工作台的主干版本数已用到配额的 80%，超过配额后推送会被拒绝']
    ]);
    controller.snapshot!.prs = [{ taskId: 'task-1', status: 'review' }];
    controller.changed();
    await vi.waitFor(() => expect(q('my-changes-review')).not.toBeNull());
    expect(q('my-changes-review')?.textContent).toBe(
      '推送会更新审核中的变更请求：合并预览随之重新生成，已有的批准要重新给出'
    );
    // 提示在按钮之前、同在推送框里
    const footer = q('my-changes-footer')!;
    const order = [...footer.querySelectorAll<HTMLElement>('[data-testid]')].map(node => node.dataset['testid']);
    expect(order.indexOf('my-changes-quota-hint')).toBeLessThan(order.indexOf('my-changes-action'));
    expect(order.indexOf('my-changes-review')).toBeLessThan(order.indexOf('my-changes-action'));
    // 别的分支上的审核中变更请求、已合并的不算
    controller.snapshot!.prs = [
      { taskId: 'task-2', status: 'review' },
      { taskId: 'task-1', status: 'merged' }
    ];
    controller.changed();
    await vi.waitFor(() => expect(q('my-changes-review')).toBeNull());
    // 配额回落后不再写
    set({ quotaNearLimit: [] });
    expect(q('my-changes-quota-hint')).toBeNull();
  });

  it('修改超过单个版本的上限：按平台规划的批数写明将分几批推送；一批、没有超限时不写（ADMIN-US-229 AC#7）', async () => {
    Object.assign(globalThis, { [testPointsKey]: { 'push-max-changes': 1 } });
    try {
      let plan: ReturnType<typeof vi.spyOn> | undefined;
      const { q, settle } = setup({
        controller: controller => {
          // 内存团队库不规划批数：像平台那样，带了 commitLimit 的 diff 多给一个 commitBatchCount
          const tree = controller.database.tree;
          const diff = tree.diff.bind(tree);
          plan = vi.spyOn(tree, 'diff').mockImplementation(async options => ({
            ...(await diff()),
            ...(options?.commitLimit ? { commitBatchCount: 3 } : {})
          }));
        }
      });
      await settle();
      await vi.waitFor(() => expect(q('my-changes-batches')).not.toBeNull());
      expect(plan).toHaveBeenCalledWith({ commitLimit: { maxEntries: 1, maxBytes: 4 * 1024 * 1024 - 4096 } });
      expect(q('my-changes-batches')?.dataset['batches']).toBe('3');
      expect(q('my-changes-batches')?.textContent).toBe(
        '修改超过单个版本的上限，将分 3 批推送：先在此设备上拆成 3 个版本，再逐批上传'
      );
    } finally {
      Reflect.deleteProperty(globalThis, testPointsKey);
    }
    document.body.replaceChildren();
    const plain = setup();
    await plain.settle();
    expect(plain.q('my-changes-batches')).toBeNull();
  });

  it('按钮此刻不推送时不写这几句：有待拉取的版本先拉取、推送停用（离线）', async () => {
    const quota: UsageItem[] = [{ item: 'storage', used: 90, quota: 100, percent: 90, nearLimit: true }];
    const pulling = setup({ scene: { pullable: 1, quotaNearLimit: quota } });
    await pulling.settle();
    expect(pulling.q('my-changes-action')?.dataset['action']).toBe('pull');
    expect(pulling.q('my-changes-quota-hint')).toBeNull();
    document.body.replaceChildren();
    const offline = setup({ scene: { online: false, quotaNearLimit: quota } });
    await offline.settle();
    expect(offline.q('my-changes-action')?.getAttribute('aria-disabled')).toBe('true');
    expect(offline.q('my-changes-quota-hint')).toBeNull();
  });

  it('清单在核对之后有变化（捕获位过期）：这一轮不算，重读清单并提示再点一次（AC#17）', async () => {
    const { q, all, workbench, controller, settle } = setup();
    await settle();
    workbench.pushWith.mockImplementationOnce(async () => {
      controller.database.branches.get('main')!.entries.push(entry('Asset', 'a3', 'insert', { name: '键盘' }, null));
      return 'stale';
    });
    q('my-changes-action')!.click();
    await vi.waitFor(() => expect(q('my-changes-stale')).not.toBeNull());
    expect(q('my-changes-stale')?.textContent).toContain('核对后再点一次推送');
    await vi.waitFor(() => expect(all('my-changes-row')).toHaveLength(4));
    // 说明没改过：跟着清单换成新的自动摘要
    expect((q('my-changes-message') as HTMLTextAreaElement).value).toBe('资产：新增 2、修改 1；分类：删除 1');
  });

  it('推送成功、修改清空之后：修改页签是空态，页底推送停用并写明没有可推送的修改（AC#17）', async () => {
    const { q, all, workbench, controller, set, settle } = setup();
    await settle();
    workbench.pushWith.mockImplementationOnce(async () => {
      controller.database.branches.get('main')!.entries.length = 0;
      return 'done';
    });
    q('my-changes-action')!.click();
    await vi.waitFor(() => expect(workbench.pushWith).toHaveBeenCalledOnce());
    set({ pushable: 0, round: 1 });
    await vi.waitFor(() => expect(all('my-changes-row')).toHaveLength(0));
    expect(q('my-changes-empty')).not.toBeNull();
    expect(q('my-changes-action')?.getAttribute('aria-disabled')).toBe('true');
    expect(q('my-changes-action-reason')?.dataset['code']).toBe('nothing-to-push');
    expect((q('my-changes-message') as HTMLTextAreaElement).value).toBe('');
  });
});

describe('照 GitHub Desktop 的一页（2026-12-08）', () => {
  it('左栏是页签、筛选框、「N 项修改」表头与列表，底部是推送框；宽屏默认选中第一行，右栏是它的字段差异；按钮写「推送到 〈分支〉」', async () => {
    const { q, all, settle } = setup();
    await settle();
    const sidebar = q('my-changes-sidebar')!;
    expect(sidebar.querySelector('[role="tablist"]')).not.toBeNull();
    expect(sidebar.contains(q('my-changes-filter'))).toBe(true);
    expect(q('my-changes-count')?.textContent).toBe('3 项修改');
    expect(sidebar.contains(q('my-changes-footer'))).toBe(true);
    // 列表不撑满左栏（收缩包裹、内部滚动）：提交没几条时推送框紧贴内容，多时封顶到底、列表内滚
    expect(q('my-changes-sidebar-list')?.className).toContain('shrink');
    expect(q('my-changes-sidebar-list')?.className).not.toContain('flex-1');
    expect(all('my-changes-row')[0].getAttribute('aria-selected')).toBe('true');
    expect(q('my-changes-detail')?.querySelectorAll('[data-testid="my-changes-field"]').length).toBeGreaterThan(0);
    expect(q('my-changes-action')?.textContent).toContain('推送到 调整报价');
    // 行上的状态是方块图标，读屏读出状态词
    expect(all('my-changes-row').map(row => row.querySelector('[data-operation]')?.textContent)).toEqual([
      '新增',
      '修改',
      '删除'
    ]);
  });

  it('筛选框按显示名过滤列表，过滤后输入框不重建（焦点与输入都在）；没有匹配时写明', async () => {
    const { q, all, settle } = setup();
    await settle();
    const filter = q('my-changes-filter') as HTMLInputElement;
    filter.value = '显示器';
    filter.dispatchEvent(new window.Event('input') as unknown as Event);
    expect(all('my-changes-row').map(row => row.dataset['recordId'])).toEqual(['a2']);
    expect(q('my-changes-filter')).toBe(filter);
    filter.value = '没有这条';
    filter.dispatchEvent(new window.Event('input') as unknown as Event);
    expect(all('my-changes-row')).toHaveLength(0);
    expect(q('my-changes-list')?.textContent).toContain('没有符合筛选的修改');
  });

  it('没有未推送的修改：右栏是大标题与建议的下一步（有待拉取时拉取、打开概览、打开分支页），推送框照常在左栏底部', async () => {
    const { q, settle, navigate, commands } = setup({ entries: [], scene: { pushable: 0, pullable: 2 } });
    await settle();
    const empty = q('my-changes-empty')!;
    expect(empty.textContent).toContain('没有未推送的修改');
    expect(q('my-changes-suggest-pull')?.closest('article')?.textContent).toContain('拉取 2 个版本');
    q('my-changes-suggest-pull')!.click();
    await vi.waitFor(() => expect(commands.pull).toHaveBeenCalledOnce());
    q('my-changes-suggest-browse')!.click();
    expect(navigate).toHaveBeenLastCalledWith('/dashboard');
    q('my-changes-suggest-branches')!.click();
    expect(navigate).toHaveBeenLastCalledWith('/branches');
    expect(q('my-changes-footer')).not.toBeNull();
  });

  it('历史页签的地址带要定位的版本：挂载时选中它；浏览器前进后退换了版本时跟着换', async () => {
    expect(myChangesPath('history', 'v9')).toBe('/my-changes?tab=history&version=v9');
    expect(myChangesVersionOf('?tab=history&version=v9')).toBe('v9');
    expect(myChangesVersionOf('?tab=history')).toBeNull();
    window.history.replaceState(null, '', '/my-changes?tab=history&version=m1');
    const page = setup({
      entries: [],
      controller: controller => {
        controller.mainHead = 'm2';
        controller.task = {
          context: { taskId: 'trunk' },
          remoteHead: 'm2',
          unpushed: 0,
          saved: 0,
          nameSource: 'unnamed'
        };
        controller.histories.set('shared', {
          commits: [version('m2', 'merge', 'Merge 乙'), version('m1', 'merge', 'Merge 甲')],
          hasEarlier: false
        });
      }
    });
    await vi.waitFor(() => expect(page.q('history-detail')?.dataset['versionId']).toBe('m1'));
    expect(page.all('history-row').find(row => row.dataset['versionId'] === 'm1')?.dataset['located']).toBe('true');
    window.history.replaceState(null, '', '/my-changes?tab=history&version=m2');
    window.dispatchEvent(new window.PopStateEvent('popstate') as unknown as Event);
    await vi.waitFor(() => expect(page.q('history-detail')?.dataset['versionId']).toBe('m2'));
  });

  it('站内跳转只换了查询（经路由桥，不发 popstate）：历史页签上点侧栏「我的修改」回到修改页签，再点历史页签照常写进地址；带 version 的站内地址选中那个版本；离开本页的地址不动页签', async () => {
    window.history.replaceState(null, '', '/my-changes?tab=history');
    const page = setup({
      route: true,
      entries: [],
      controller: controller => {
        controller.mainHead = 'm2';
        controller.task = {
          context: { taskId: 'trunk' },
          remoteHead: 'm2',
          unpushed: 0,
          saved: 0,
          nameSource: 'unnamed'
        };
        controller.histories.set('shared', {
          commits: [version('m2', 'merge', 'Merge 乙'), version('m1', 'merge', 'Merge 甲')],
          hasEarlier: false
        });
      }
    });
    await vi.waitFor(() => expect(page.q('history-detail')?.dataset['versionId']).toBe('m2'));
    // 侧栏的「我的修改」链接：地址回到没有查询的 /my-changes
    page.go('my-changes', '');
    await vi.waitFor(() => expect(page.q('my-changes')?.dataset['tab']).toBe('changes'));
    const history = page.all('my-changes-tab').find(tab => tab.dataset['tab'] === 'history')!;
    expect(history.getAttribute('aria-selected')).toBe('false');
    history.click();
    expect(page.selectTab).toHaveBeenLastCalledWith('history');
    // 站内地址带要定位的版本（例如审计的合并追溯、变更请求页的版本行）
    page.go('my-changes', '?tab=history&version=m1');
    await vi.waitFor(() => expect(page.q('history-detail')?.dataset['versionId']).toBe('m1'));
    expect(page.q('my-changes')?.dataset['tab']).toBe('history');
    const row = (id: string) => page.all('history-row').find(node => node.dataset['versionId'] === id);
    expect(row('m1')?.dataset['located']).toBe('true');
    // 地址指向的正是已选中的版本：标记照样跟到它
    row('m2')!.click();
    await vi.waitFor(() => expect(page.q('history-detail')?.dataset['versionId']).toBe('m2'));
    page.go('my-changes', '?tab=history&version=m2');
    await vi.waitFor(() => expect(row('m2')?.dataset['located']).toBe('true'));
    expect(row('m1')?.dataset['located']).toBeUndefined();
    // 已经离开本页（卸载之前路由桥还会通知一次）：页签与选中的版本不动
    page.go('audit', '?category=branches');
    expect(page.q('my-changes')?.dataset['tab']).toBe('history');
    expect(page.q('history-detail')?.dataset['versionId']).toBe('m2');
    page.dispose();
    expect(page.routeListeners.size).toBe(0);
  });
});

describe('页签（AC#2）', () => {
  it('role="tablist"，左右方向键切换；当前页签交给地址（查询参数 tab），按地址打开历史页签', async () => {
    const { q, all, selectTab, settle } = setup();
    await settle();
    const changes = all('my-changes-tab')[0];
    changes.focus();
    press(changes, 'ArrowRight');
    expect(selectTab).toHaveBeenCalledWith('history');
    expect(q('my-changes')?.dataset['tab']).toBe('history');
    expect(document.activeElement?.getAttribute('data-tab')).toBe('history');
    expect(q('my-changes-incoming')).not.toBeNull();
    expect(myChangesPath('history')).toBe('/my-changes?tab=history');
    expect(myChangesPath('changes')).toBe('/my-changes');
    expect(myChangesTabOf('?tab=history')).toBe('history');
    expect(myChangesTabOf('')).toBe('changes');
    window.history.replaceState(null, '', '/my-changes?tab=history');
    const reopened = setup();
    expect(reopened.q('my-changes')?.dataset['tab']).toBe('history');
  });
});

describe('历史页签：待拉取与最近活动（AC#5、AC#7）', () => {
  it('待拉取分主干与当前分支两组：主干写「合并：〈标题〉」并标合并人，没有英文前缀；分支版本标作者；点一行详情显示说明、人物与时间（AC#5）', async () => {
    const { q, all, settle } = setup({
      tab: 'history',
      scene: { pullable: 3, pushable: 0 },
      entries: [],
      controller: controller => {
        controller.mainHead = 'local-main';
        controller.snapshot = {
          head: 'main-head',
          tasks: [{ id: 'task-1', head: 'remote-new' }],
          members: [
            { id: 'u2', email: 'merger@example.com' },
            { id: 'u1', email: 'u1@example.com' }
          ],
          prs: []
        };
        controller.versions.set('main-head..local-main', [
          version('m2', 'merge', 'Merge 调整报价'),
          version('m1', 'merge', 'Merge 新增分类')
        ]);
        controller.versions.set('remote-new..remote-head', [version('b1', 'normal', '另一台设备上的修改', 'u1')]);
      }
    });
    await vi.waitFor(() => expect(all('my-changes-incoming-row')).toHaveLength(3));
    await settle();
    const rows = all('my-changes-incoming-row');
    expect(rows.map(row => [row.dataset['group'], row.dataset['versionId']])).toEqual([
      ['main', 'm2'],
      ['main', 'm1'],
      ['branch', 'b1']
    ]);
    expect(rows[0].textContent).toContain('合并：调整报价');
    expect(rows[0].textContent).toContain('合并人：merger@example.com');
    expect(rows[0].textContent).not.toContain('Merge');
    expect(rows[2].textContent).toContain('作者：u1@example.com');
    expect(q('my-changes-incoming-count')?.textContent).toBe('3');
    expect(q('my-changes-incoming-checked-at')?.textContent).toMatch(/^上次检查：/);
    rows[2].click();
    const detail = q('my-changes-detail')!;
    expect(detail.textContent).toContain('另一台设备上的修改');
    expect(detail.textContent).toContain('作者');
    expect(detail.textContent).toContain('u1@example.com');
    expect(detail.querySelector('code')?.title).toBe('b1');
  });

  it('本分支与主干两组（ADMIN-US-258 AC#12，2026-12-08 起历史并进本页）：只列此设备上已有的版本；待拉取的行标明尚未拉取；点一行右栏显示版本详情，主干版本有恢复入口', async () => {
    const { q, all, settle } = setup({
      tab: 'history',
      scene: { pullable: 3, pushable: 1 },
      entries: [],
      controller: controller => {
        controller.mainHead = 'm1';
        controller.task = {
          context: { taskId: 'task-1' },
          remoteHead: 'b2',
          unpushed: 0,
          saved: 1,
          name: '调价',
          nameSource: 'user',
          registered: true,
          base: 'm1'
        };
        controller.snapshot = {
          head: 'm3',
          tasks: [{ id: 'task-1', head: 'b3' }],
          members: [{ id: 'u2', email: 'merger@example.com' }],
          prs: []
        };
        controller.versions.set('m3..m1', [version('m3', 'merge', 'Merge 甲'), version('m2', 'merge', 'Merge 乙')]);
        controller.versions.set('b3..b2', [version('b3', 'normal', '另一台设备上的版本')]);
        controller.histories.set('shared', {
          commits: [
            { ...version('m3', 'merge', 'Merge 甲'), candidateId: 'k3' },
            { ...version('m2', 'merge', 'Merge 乙'), candidateId: 'k2' },
            { ...version('m1', 'merge', 'Merge 丙'), candidateId: 'k1' }
          ],
          hasEarlier: false
        });
        controller.histories.set('task:task-1', {
          commits: [
            version('b3', 'normal', '另一台设备上的版本'),
            version('b2', 'normal', '第二版'),
            version('b1', 'normal', '第一版')
          ],
          hasEarlier: false
        });
        controller.contents.set('m1', {
          ...version('m1', 'merge', 'Merge 丙'),
          candidateId: 'k1',
          changes: [],
          records: {}
        });
      }
    });
    await vi.waitFor(() => expect(all('my-changes-incoming-row')).toHaveLength(3));
    await settle();
    expect(all('my-changes-incoming-pending').map(node => node.textContent)).toEqual([
      '尚未拉取',
      '尚未拉取',
      '尚未拉取'
    ]);
    const groups = all('my-changes-history-group');
    expect(groups.map(group => group.dataset['group'])).toEqual(['branch', 'main']);
    const rows = (group: HTMLElement) => [...group.querySelectorAll<HTMLElement>('[data-testid="history-row"]')];
    // 本分支从本机记下的云端头往下；主干从本机主干头往下
    expect(rows(groups[0]).map(row => row.dataset['versionId'])).toEqual(['b2', 'b1']);
    expect(rows(groups[1]).map(row => row.dataset['versionId'])).toEqual(['m1']);
    expect(rows(groups[0])[0].textContent).toContain('作者：');
    const main = rows(groups[1])[0].textContent ?? '';
    expect(main).toContain('合并：丙');
    expect(main).toContain('合并人：merger@example.com');
    expect(main).not.toContain('Merge');
    // 同一组里勾两个版本对比（ADMIN-US-258 AC#3）：勾选框在本分支与主干两组的行首
    expect(rows(groups[0])[0].querySelector('[data-testid="history-select"]')).not.toBeNull();
    rows(groups[1])[0].click();
    await vi.waitFor(() => expect(q('history-detail')?.dataset['versionId']).toBe('m1'));
    const detail = q('my-changes-detail')!;
    expect(detail.textContent).toContain('合并：丙');
    expect(detail.querySelector('code')?.title).toBe('m1');
    // 整块重绘后重新取：选中的行带标记
    expect(all('history-row').find(row => row.dataset['versionId'] === 'm1')?.dataset['selected']).toBe('true');
    // 本机主干头那个版本的恢复入口停用（这就是最新版本）；合并版本可以查看变更请求
    expect(q('history-restore')?.dataset['disabledReason']).toBe('latest');
    expect(q('history-open-request')).not.toBeNull();
  });

  it('在「主干」位置只有待拉取与主干两组；分支仅在此设备时本分支一组写明推送后才有（ADMIN-US-258 AC#12）', async () => {
    const trunk = setup({
      tab: 'history',
      scene: { pullable: 0 },
      controller: controller => {
        controller.task = {
          context: { taskId: 'task-1' },
          remoteHead: 'x',
          unpushed: 0,
          saved: 0,
          nameSource: 'unnamed'
        };
      }
    });
    await trunk.settle();
    expect(trunk.all('my-changes-history-group').map(group => group.dataset['group'])).toEqual(['main']);
    trunk.dispose();
    const local = setup({
      tab: 'history',
      scene: { pullable: 0 },
      controller: controller => {
        controller.task = {
          context: { taskId: 'task-1' },
          remoteHead: 'x',
          unpushed: 0,
          saved: 1,
          name: '调价',
          nameSource: 'user',
          registered: false
        };
      }
    });
    await local.settle();
    expect(local.q('my-changes-history-local')?.textContent).toBe('这条分支仅在此设备：推送后才有云端版本');
  });

  it('没有待拉取的版本：写「已是最新」与检查时间（AC#5）', async () => {
    const { q, settle } = setup({ tab: 'history', scene: { pullable: 0 } });
    await settle();
    await vi.waitFor(() => expect(q('my-changes-up-to-date')?.textContent).toBe('已是最新'));
  });

  it('最近活动：只读列出内核记下的轮次，最新的在前；日期与时间、方向、数量与单位、分支与结果，失败写明原因（AC#7）', async () => {
    const { all, activity, set, settle } = setup({ tab: 'history' });
    activity.push(
      {
        at: Date.UTC(2026, 11, 2, 9, 5),
        command: 'push',
        kind: 'failure',
        count: 3,
        branch: '调整报价',
        message: '推送没有完成：服务暂时不可用。修改仍保留在此设备，可以再推送一次'
      },
      {
        at: Date.UTC(2026, 11, 2, 9, 0),
        command: 'pull',
        kind: 'success',
        count: 2,
        branch: '',
        message: '已拉取 2 个主干版本'
      },
      { at: Date.UTC(2026, 11, 2, 8, 55), command: 'check', kind: 'success', count: 0, branch: '', message: '已是最新' }
    );
    set({ round: 3 });
    await settle();
    const rows = all('my-changes-activity-row');
    expect(rows.map(row => [row.dataset['command'], row.dataset['kind']])).toEqual([
      ['push', 'failure'],
      ['pull', 'success'],
      ['check', 'success']
    ]);
    expect(rows[0].textContent).toContain('推送');
    expect(rows[0].textContent).toContain('3 条记录');
    expect(rows[0].textContent).toContain('分支：调整报价');
    expect(rows[0].textContent).toContain('失败');
    expect(rows[0].textContent).toContain('服务暂时不可用');
    expect(rows[1].textContent).toContain('2 个版本');
    expect(rows[1].textContent).toContain('主干');
    expect(rows[1].querySelector('time')?.dateTime).toBe(new Date(Date.UTC(2026, 11, 2, 9, 0)).toISOString());
    expect(rows[2].textContent).toContain('检查更新');
  });
});

describe('分批载入（AC#7）', () => {
  it('同一实体 150 条修改：首批 100 行，继续载入后 150 行；组标题始终是 150', async () => {
    const entries = Array.from({ length: 150 }, (_, index) =>
      entry('Asset', `a${String(index).padStart(3, '0')}`, 'insert', { name: `资产 ${index}` }, null)
    );
    const { q, all, settle } = setup({ entries, scene: { pushable: 150 } });
    await settle();
    expect(all('my-changes-row')).toHaveLength(100);
    expect(document.querySelector('[data-testid="my-changes-list"] [role="presentation"]')?.textContent).toBe(
      '资产（150）'
    );
    const more = q('my-changes-load-more')!;
    expect(more.dataset['list']).toBe('pending');
    more.click();
    await vi.waitFor(() => expect(all('my-changes-row')).toHaveLength(150));
    expect(q('my-changes-load-more')).toBeNull();
  });

  it('待拉取 120 个：首批 100 行并写明另有 20 个更早的版本，继续载入往前读，之后 120 行', async () => {
    const versions = Array.from({ length: 120 }, (_, index) => version(`m${index}`, 'merge', `Merge 标题 ${index}`));
    const { q, all, controller, settle } = setup({
      tab: 'history',
      scene: { pullable: 120, pushable: 0 },
      entries: [],
      controller: fake => {
        fake.mainHead = 'local-main';
        fake.versions.set('main-head..local-main', versions);
      }
    });
    await vi.waitFor(() => expect(all('my-changes-incoming-row')).toHaveLength(100));
    await settle();
    expect(q('my-changes-incoming')?.textContent).toContain('另有 20 个更早的版本');
    const more = q('my-changes-load-more')!;
    expect(more.dataset['list']).toBe('incoming');
    more.click();
    await vi.waitFor(() => expect(all('my-changes-incoming-row')).toHaveLength(120));
    expect(controller.history.mock.lastCall?.[2]).toEqual({ before: 'm99', limit: 100 });
    expect(q('my-changes-load-more')).toBeNull();
  });

  it('用例可经测试时限 my-changes-page-size 调小每批的行数（浏览器用例按比例复验 AC#7）：两份清单都按它分批', async () => {
    Object.assign(globalThis, { [testPointsKey]: { 'my-changes-page-size': 2 } });
    try {
      const entries = Array.from({ length: 3 }, (_, index) =>
        entry('Asset', `a${index}`, 'insert', { name: `资产 ${index}` }, null)
      );
      const { q, all, settle } = setup({ entries, scene: { pushable: 3 } });
      await settle();
      expect(all('my-changes-row')).toHaveLength(2);
      q('my-changes-load-more')!.click();
      await vi.waitFor(() => expect(all('my-changes-row')).toHaveLength(3));
      document.body.replaceChildren();
      const versions = Array.from({ length: 3 }, (_, index) => version(`m${index}`, 'merge', `Merge 标题 ${index}`));
      const history = setup({
        tab: 'history',
        scene: { pullable: 3, pushable: 0 },
        entries: [],
        controller: fake => {
          fake.mainHead = 'local-main';
          fake.versions.set('main-head..local-main', versions);
        }
      });
      await vi.waitFor(() => expect(history.all('my-changes-incoming-row')).toHaveLength(2));
      expect(history.q('my-changes-incoming')?.textContent).toContain('另有 1 个更早的版本');
      expect(history.controller.history.mock.lastCall?.[2]).toEqual({ limit: 2 });
    } finally {
      Reflect.deleteProperty(globalThis, testPointsKey);
    }
  });
});

describe('离线（AC#6）', () => {
  it('修改照常显示、放弃可用；历史页签是离线前读到的待拉取，不再发请求；页底按钮读出离线原因', async () => {
    const { q, all, controller, set, settle } = setup({
      scene: { pullable: 2 },
      controller: fake => {
        fake.mainHead = 'local-main';
        fake.versions.set('main-head..local-main', [
          version('m2', 'merge', 'Merge 二'),
          version('m1', 'merge', 'Merge 一')
        ]);
      }
    });
    await settle();
    await vi.waitFor(() => expect(controller.history).toHaveBeenCalled());
    const requests = controller.history.mock.calls.length;
    controller.online = false;
    set({ online: false });
    await settle();
    all('my-changes-row')[1].click();
    expect(q('my-changes-detail')?.textContent).toContain('购入价');
    expect(q('my-changes-discard')).not.toBeNull();
    const action = q('my-changes-action')!;
    expect(action.getAttribute('aria-disabled')).toBe('true');
    expect(document.getElementById(action.getAttribute('aria-describedby')!)?.textContent).toContain('当前离线');
    all('my-changes-tab')[1].click();
    await vi.waitFor(() => expect(all('my-changes-incoming-row')).toHaveLength(2));
    expect(q('my-changes-incoming')?.textContent).toContain('当前离线：显示的是离线前检查到的结果');
    expect(q('my-changes-load-more')).toBeNull();
    expect(controller.history.mock.calls.length).toBe(requests);
  });
});

describe('上次未完成上传的版本（AC#4）', () => {
  it('只在存在时出现：列出说明、存成时间与所含记录数；这些记录仍在清单里；「重试」调用内核的重试', async () => {
    const commit = {
      commitId: 'v-unsent',
      parentIds: ['remote-head'],
      kind: 'normal',
      message: '调整报价',
      authorId: 'u1',
      createdAt: new Date(Date.UTC(2026, 11, 2, 7, 30)),
      units: [
        { ...entry('Asset', 'a8', 'update', { name: '新名' }, { name: '旧名' }) },
        { ...entry('Asset', 'a9', 'insert', { name: '新增的' }, null) }
      ]
    } as unknown as CommitExchangeRecord;
    const { q, all, workbench, settle } = setup({
      entries: [],
      scene: { pushable: 2 },
      controller: fake => {
        fake.task = { ...fake.task!, unpushed: 1, saved: 0 };
        vi.spyOn(fake.database.tree, 'exportCommits').mockResolvedValue({
          headCommitId: 'v-unsent',
          commits: [commit]
        });
      }
    });
    await settle();
    const section = q('my-changes-unfinished')!;
    expect(section.textContent).toContain('上次未完成上传的版本');
    expect(section.textContent).toContain('调整报价');
    expect(section.textContent).toContain('2 条记录');
    expect(all('my-changes-row').map(row => row.dataset['recordId'])).toEqual(['a8', 'a9']);
    // 工作树里没有修改：没有放弃入口，说明随上次存成的版本固定
    expect(q('my-changes-discard')).toBeNull();
    expect((q('my-changes-message') as HTMLTextAreaElement).readOnly).toBe(true);
    q('my-changes-retry')!.click();
    await vi.waitFor(() => expect(workbench.retryUpload).toHaveBeenCalledOnce());
  });

  it('没有这类版本时该区不出现', async () => {
    const { q, settle } = setup();
    await settle();
    expect(q('my-changes-unfinished')).toBeNull();
  });
});

describe('放弃修改（AC#8、AC#14、AC#15）', () => {
  it('确认框写明将丢失几条记录的修改并逐条列出显示名，写明未完成上传的版本不受影响；在版本里也改过的写明仍计入待推送；取消零变化，确认才放弃（AC#8、AC#15）', async () => {
    const commit = {
      commitId: 'v-unsent',
      parentIds: ['remote-head'],
      kind: 'normal',
      message: '上一版',
      authorId: 'u1',
      createdAt: new Date(Date.UTC(2026, 11, 2, 7, 30)),
      units: [entry('Asset', 'a2', 'update', { purchasePrice: 1700 }, { purchasePrice: 1500 })]
    } as unknown as CommitExchangeRecord;
    const { q, all, controller, perform, settle } = setup({
      controller: fake => {
        fake.task = { ...fake.task!, unpushed: 1 };
        vi.spyOn(fake.database.tree, 'exportCommits').mockResolvedValue({
          headCommitId: 'v-unsent',
          commits: [commit]
        });
      }
    });
    await settle();
    q('my-changes-discard')!.click();
    const dialog = document.querySelector<HTMLElement>('[data-testid="my-changes-discard-dialog"]')!;
    expect(dialog.textContent).toContain('将丢失 3 条记录的修改');
    const listed = [...dialog.querySelectorAll<HTMLElement>('[data-testid="my-changes-discard-row"]')];
    expect(listed.map(item => item.dataset['recordId'])).toEqual(['a1', 'a2', 'c1']);
    expect(listed[1].textContent).toContain('显示器 27 寸');
    expect(listed[1].textContent).toContain('在上次未完成上传的版本里另有修改，放弃后仍计入待推送');
    expect(listed[0].textContent).not.toContain('另有修改');
    expect(dialog.textContent).toContain('上次未完成上传的版本不受影响');
    expect(dialog.textContent).toContain('放弃后不能恢复');
    dialog.querySelector<HTMLElement>('[data-testid="my-changes-discard-cancel"]')!.click();
    expect(document.querySelector('[data-testid="my-changes-discard-dialog"]')).toBeNull();
    expect(controller.discardDraft).not.toHaveBeenCalled();
    expect(all('my-changes-row')).toHaveLength(3);
    // 按钮在动作进行期间短暂不可用（`button()` 的写法）：等它恢复再点第二次
    await vi.waitFor(() => expect((q('my-changes-discard') as HTMLButtonElement).disabled).toBe(false));
    q('my-changes-discard')!.click();
    document.querySelector<HTMLElement>('[data-testid="my-changes-discard-confirm"]')!.click();
    await vi.waitFor(() => expect(controller.discardDraft).toHaveBeenCalledOnce());
    expect(perform).toHaveBeenCalledOnce();
  });

  it('工作树只改了说明、名称在未完成上传的版本里：确认框照样写记录显示名，不写记录标识（AC#8、AC#15）', async () => {
    const commit = {
      commitId: 'v-unsent',
      parentIds: ['remote-head'],
      kind: 'normal',
      message: '上一版',
      authorId: 'u1',
      createdAt: new Date(Date.UTC(2026, 11, 2, 7, 30)),
      units: [entry('AssetCategory', 'n1', 'insert', { name: '记录甲改名', description: null }, null)]
    } as unknown as CommitExchangeRecord;
    const { q, settle } = setup({
      entries: [entry('AssetCategory', 'n1', 'update', { description: '工作树里的说明' }, { description: null })],
      controller: fake => {
        fake.task = { ...fake.task!, unpushed: 1 };
        vi.spyOn(fake.database.tree, 'exportCommits').mockResolvedValue({
          headCommitId: 'v-unsent',
          commits: [commit]
        });
      }
    });
    await settle();
    q('my-changes-discard')!.click();
    const dialog = document.querySelector<HTMLElement>('[data-testid="my-changes-discard-dialog"]')!;
    const [row] = [...dialog.querySelectorAll<HTMLElement>('[data-testid="my-changes-discard-row"]')];
    expect(row.textContent).toContain('记录甲改名');
    expect(row.textContent).not.toContain('n1');
    expect(row.textContent).toContain('在上次未完成上传的版本里另有修改，放弃后仍计入待推送');
  });

  it('有未保存的输入时点「放弃修改」：不弹确认框，交给控制器提示（AC#14）', async () => {
    const { q, controller, settle } = setup();
    await settle();
    controller.ensureSaved.mockImplementation(() => {
      throw new Error('先在编辑界面里保存或取消未保存的输入');
    });
    q('my-changes-discard')!.click();
    expect(document.querySelector('[data-testid="my-changes-discard-dialog"]')).toBeNull();
    expect(controller.failure).toHaveBeenCalledOnce();
  });
});

describe('只读成员（AC#10）', () => {
  it('从未有过编辑权、没有修改：空态写明只读成员不能修改数据，没有放弃；页底推送读出没有编辑权', async () => {
    const { q, settle } = setup({
      entries: [],
      scene: { pushable: 0, canEdit: false, role: 'viewer', permissions: ['read'] }
    });
    await settle();
    expect(q('my-changes-empty')?.textContent).toContain('你在工作台是只读成员，不能修改数据');
    expect(q('my-changes-discard')).toBeNull();
    const action = q('my-changes-action')!;
    expect(action.getAttribute('aria-disabled')).toBe('true');
    // 保留、可聚焦但不可用，读屏读出没有编辑权；入口带原因码（ADMIN-US-242 AC#1）
    expect(action.dataset['disabledReason']).toBe('no-edit');
    expect(action.getAttribute('aria-describedby')).toBe(q('my-changes-action-reason')?.id);
    expect(q('my-changes-action-reason')?.dataset['code']).toBe('no-edit');
    expect(q('my-changes-action-reason')?.textContent).toContain('没有编辑权');
  });

  it('有未推送修改时写明「未推送 n 项，只存在于此设备」；浏览器没有准许持久存储时紧接着写明可能被自动清理，获准或还没申请时不写（ADMIN-US-234 AC#3、AC#10）', async () => {
    const { q, settle, set } = setup({ scene: { pushable: 3, persisted: false } });
    await settle();
    const note = q('unpushed-device-only')!;
    expect(note.dataset['unpushed']).toBe('3');
    const risk = q('storage-persistence')!;
    expect(risk.dataset['persisted']).toBe('false');
    expect(risk.textContent).toBe('浏览器可能在存储紧张或长期未使用时自动清理此设备的数据');
    // 风险说明在那一句之后
    expect(note.compareDocumentPosition(risk) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    set({ persisted: true });
    await settle();
    expect(q('unpushed-device-only')).not.toBeNull();
    expect(q('storage-persistence')).toBeNull();
    set({ persisted: null });
    await settle();
    expect(q('storage-persistence')).toBeNull();
    set({ persisted: false, pushable: 0 });
    await settle();
    expect(q('unpushed-device-only')).toBeNull();
    expect(q('storage-persistence')).toBeNull();
  });

  it('有修改长期未推送：常驻一条提醒，写明项数与停留天数，可导出；推送或放弃之后（内核不再给出）消失（ADMIN-US-234 AC#8）', async () => {
    const { q, settle, set } = setup({ scene: { stale: { count: 3, days: 9, taskId: 'task-1' } } });
    await settle();
    const reminder = q('stale-reminder')!;
    expect(reminder.textContent).toContain('有 3 项修改已在此设备上停留 9 天未推送');
    expect(reminder.querySelector('[data-testid="unpushed-export"]')).not.toBeNull();
    expect(reminder.querySelector('[data-testid="stale-reminder-later"]')).toBeNull();
    set({ stale: null, pushable: 0 });
    await settle();
    expect(q('stale-reminder')).toBeNull();
  });

  it('降权之前保存的修改照常列出，写明恢复编辑权后可以推送，放弃可用', async () => {
    const { q, all, settle } = setup({
      scene: { pushable: 3, canEdit: false, role: 'viewer', permissions: ['read'] }
    });
    await settle();
    expect(all('my-changes-row')).toHaveLength(3);
    expect(q('my-changes-readonly')?.textContent).toContain('恢复编辑权后可以推送');
    expect(q('my-changes-discard')).not.toBeNull();
    expect(q('my-changes-action-reason')?.dataset['code']).toBe('no-edit');
  });
});

describe('顶栏「推送」带来的请求：去这一页的推送框（ADMIN-US-229，2026-12-10）', () => {
  it('页面已挂载：收到请求后焦点落在推送说明框，请求只认领一次；之后的重绘不抢走焦点（说明框带焦点键）', async () => {
    const { q, set, settle } = setup();
    await settle();
    expect(document.activeElement).not.toBe(q('my-changes-message'));
    requestPushBox();
    expect(document.activeElement).toBe(q('my-changes-message'));
    expect(takePushBoxRequest()).toBe(false);
    // 重绘（内核通知、清单重读）后焦点与光标仍在说明框里
    set({ round: 1 });
    expect(document.activeElement).toBe(q('my-changes-message'));
    // 用户把焦点移走之后，重绘不再把它抢回说明框
    (q('my-changes-filter') as HTMLInputElement).focus();
    set({ round: 2 });
    expect(document.activeElement).not.toBe(q('my-changes-message'));
  });

  it('页面还没挂载（从别的分区跳过来：顶栏先发请求再导航）：挂上之后认领，焦点落在说明框', async () => {
    requestPushBox();
    const { q, settle } = setup();
    await settle();
    expect(document.activeElement).toBe(q('my-changes-message'));
    expect(takePushBoxRequest()).toBe(false);
  });

  it('请求过了时效就作废：之后打开这一页不会被抢走焦点', async () => {
    const now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(now - 60_000);
    requestPushBox();
    clock.mockRestore();
    const { q, settle } = setup();
    await settle();
    expect(document.activeElement).not.toBe(q('my-changes-message'));
  });

  it('正在看历史页签：先不动，随后的导航换回修改页签时落实（顶栏的推送先发请求、再导航到没有查询的 /my-changes）', async () => {
    window.history.replaceState(null, '', '/my-changes?tab=history');
    const page = setup({ route: true, entries: [] });
    await page.settle();
    expect(page.q('my-changes')?.dataset['tab']).toBe('history');
    requestPushBox();
    expect(page.q('my-changes')?.dataset['tab']).toBe('history');
    expect(document.activeElement).not.toBe(page.q('my-changes-message'));
    page.go('my-changes', '');
    await vi.waitFor(() => expect(page.q('my-changes')?.dataset['tab']).toBe('changes'));
    expect(document.activeElement).toBe(page.q('my-changes-message'));
  });

  it('窄屏上正看着一条修改的详情：回到列表一栏（推送框在那一栏）再落焦点', async () => {
    const { q, all, settle } = setup({ mobile: true });
    await settle();
    all('my-changes-row')[1].click();
    expect(q('my-changes-footer')).toBeNull();
    requestPushBox();
    expect(q('my-changes-detail')).toBeNull();
    expect(document.activeElement).toBe(q('my-changes-message'));
  });

  it('页面卸载之后不再响应请求：请求留着，等下一次挂上的页面认领', async () => {
    const { dispose, settle } = setup();
    await settle();
    dispose();
    requestPushBox();
    expect(takePushBoxRequest()).toBe(true);
  });
});

describe('窄屏与跨标签页（AC#13、AC#16）', () => {
  it('外壳判为移动端：先列表，点一行进入详情，详情上有返回列表，返回后焦点回到那一行（AC#16）', async () => {
    const { q, all, settle, setCompact } = setup({ mobile: true });
    await settle();
    expect(q('my-changes-detail')).toBeNull();
    all('my-changes-row')[1].click();
    expect(q('my-changes-list')).toBeNull();
    expect(q('my-changes-detail')?.textContent).toContain('购入价');
    expect(document.activeElement).toBe(q('my-changes-back'));
    q('my-changes-back')!.click();
    expect(q('my-changes-detail')).toBeNull();
    expect(document.activeElement?.getAttribute('data-record-id')).toBe('a2');
    // 回到宽屏：左右两栏
    setCompact(false);
    expect(q('my-changes-list')).not.toBeNull();
    expect(q('my-changes-detail')).not.toBeNull();
    expect(q('my-changes-back')).toBeNull();
  });

  it('另一个标签页保存了 1 条：内核的 ↑N 变化时不刷新即重读清单，多出一行（AC#13）', async () => {
    const { all, controller, set, settle } = setup();
    await settle();
    controller.database.branches
      .get('main')!
      .entries.push(entry('Asset', 'a4', 'insert', { name: '另一页存的' }, null));
    set({ pushable: 4 });
    await vi.waitFor(() => expect(all('my-changes-row')).toHaveLength(4));
  });

  it('卸载：清空容器，不再跟随内核', async () => {
    const { host, listeners, dispose, settle } = setup();
    await settle();
    dispose();
    expect(host.children).toHaveLength(0);
    expect(listeners.size).toBe(0);
  });
});

describe('需要处理的条目卡片与动作（ADMIN-US-232）', () => {
  const action = (host: HTMLElement, id: string) =>
    host.querySelector<HTMLButtonElement>(`[data-testid="attention-action"][data-action="${id}"]`)!;

  it('分叉条目挂在需要处理区块里：写明原因、分支名与云端新版本的作者，两条出路；数量等于条目数（AC#1）', async () => {
    const { q, all, settle } = setup({ scene: { attention: [divergedItem()], diverged: true } });
    await settle();
    expect(q('my-changes-attention-count')?.textContent).toBe('1');
    const card = q('attention-item')!;
    expect(card.dataset['kind']).toBe('diverged');
    expect(card.dataset['branchId']).toBe('task-1');
    expect(card.textContent).toContain('分支：调整报价');
    expect(card.textContent).toContain('云端新版本：u2@example.com');
    expect(all('attention-action').map(node => node.textContent)).toEqual(['另存为新分支', '放弃本机修改并跟上']);
    expect(q('attention-details')).not.toBeNull();
  });

  it('另存为新分支：确认框写明会上传的修改项数与谁能看到，名称默认「原分支名（分叉）」；取消不执行，确认后交给内核并写出结果（AC#2）', async () => {
    const { host, q, workbench, settle } = setup({
      scene: { attention: [divergedItem()], diverged: true, pushable: 3 }
    });
    await settle();
    action(host, 'fork').click();
    const dialog = document.querySelector<HTMLElement>('[data-testid="attention-fork-dialog"]')!;
    expect(dialog.textContent).toContain('将把这条分支上 3 项未推送的修改上传成一条新分支');
    expect(dialog.textContent).toContain('工作台里有查看权的成员都能看到');
    const name = dialog.querySelector<HTMLInputElement>('[data-testid="attention-fork-name"]')!;
    expect(name.value).toBe('调整报价（分叉）');
    dialog.querySelector<HTMLButtonElement>('[data-testid="attention-fork-cancel"]')!.click();
    expect(workbench.attend).not.toHaveBeenCalled();
    action(host, 'fork').click();
    const again = document.querySelector<HTMLElement>('[data-testid="attention-fork-dialog"]')!;
    again.querySelector<HTMLInputElement>('[data-testid="attention-fork-name"]')!.value = '保留本机';
    again.querySelector<HTMLButtonElement>('[data-testid="attention-fork-confirm"]')!.click();
    await vi.waitFor(() =>
      expect(workbench.attend).toHaveBeenCalledWith(expect.objectContaining({ id: 'diverged:task-1' }), 'fork', {
        name: '保留本机'
      })
    );
    await vi.waitFor(() => expect(q('attention-result')?.textContent).toBe('已完成'));
    expect(q('attention-result')?.getAttribute('role')).toBe('status');
  });

  it('放弃按钮等待修改清单就绪，确认框只展示读到的记录', async () => {
    const reading = Promise.withResolvers<void>();
    const { host, settle } = setup({
      scene: { attention: [divergedItem()], diverged: true },
      controller(controller) {
        const tree = controller.database.tree;
        const status = tree.status.bind(tree);
        vi.spyOn(tree, 'status').mockImplementationOnce(async () => {
          await reading.promise;
          return status();
        });
      }
    });
    const current = () => action(host, 'discard-follow');
    expect(current().getAttribute('aria-disabled')).toBe('true');
    current().click();
    expect(document.querySelector('[data-testid="attention-discard-dialog"]')).toBeNull();
    reading.resolve();
    await settle();
    expect(current().getAttribute('aria-disabled')).toBeNull();
    current().click();
    expect(document.querySelectorAll('[data-testid="attention-discard-row"]')).toHaveLength(3);
  });

  it('放弃本机修改并跟上：确认框逐条列出将丢失的记录与字段的改前→改后，写明云端的版本保留；取消零变化（AC#3）', async () => {
    const { host, workbench, settle } = setup({ scene: { attention: [divergedItem()], diverged: true } });
    await settle();
    action(host, 'discard-follow').click();
    const dialog = document.querySelector<HTMLElement>('[data-testid="attention-discard-dialog"]')!;
    expect(dialog.textContent).toContain('云端这条分支上的版本保留');
    const rows = [...dialog.querySelectorAll<HTMLElement>('[data-testid="attention-discard-row"]')];
    expect(rows).toHaveLength(3);
    expect(dialog.textContent).toContain('将丢失 3 条记录的修改');
    // 字段的改前→改后：与详情区同一张表（字段、改前、改后）
    const updated = rows.find(row => row.dataset['recordId'] === 'a2')!;
    expect(
      [...updated.querySelectorAll('tr')].map(row => [...row.children].map(cell => cell.textContent))
    ).toContainEqual(['名称', '显示器', '显示器 27 寸']);
    dialog.querySelector<HTMLButtonElement>('[data-testid="attention-discard-cancel"]')!.click();
    expect(workbench.attend).not.toHaveBeenCalled();
    action(host, 'discard-follow').click();
    document.querySelector<HTMLButtonElement>('[data-testid="attention-discard-confirm"]')!.click();
    await vi.waitFor(() =>
      expect(workbench.attend).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'diverged:task-1' }),
        'discard-follow',
        {}
      )
    );
  });

  it('有未保存的输入时两个出路都被拦下、不弹确认框，焦点回到表单（AC#11）', async () => {
    const { host, controller, settle } = setup({ scene: { attention: [divergedItem()], diverged: true } });
    await settle();
    controller.ensureSaved.mockImplementation(() => {
      throw new Error('unsaved');
    });
    action(host, 'fork').click();
    action(host, 'discard-follow').click();
    await vi.waitFor(() => expect(controller.failure).toHaveBeenCalledTimes(2));
    expect(document.querySelector('[data-testid="attention-fork-dialog"]')).toBeNull();
    expect(document.querySelector('[data-testid="attention-discard-dialog"]')).toBeNull();
  });

  it('同一条分支有结果不确定的请求时两个出路照常可用、不读出「先确认结果」（D-29）；不在这条分支上时写明先切过去（AC#2）', async () => {
    const pending = uncertainOf('fork', 'task-1');
    const { host, settle, set } = setup({ scene: { attention: [divergedItem(), pending.item], diverged: true } });
    await settle();
    expect(action(host, 'fork').getAttribute('aria-disabled')).toBeNull();
    expect(action(host, 'discard-follow').getAttribute('aria-disabled')).toBeNull();
    expect(host.textContent).not.toContain('还没收到结果：先确认结果');
    set({ attention: [divergedItem({ branchId: 'task-2', branchName: '另一条' })] });
    expect(action(host, 'fork').getAttribute('aria-disabled')).toBe('true');
    expect(action(host, 'fork').title).toBe('先在分支菜单里切到分支「另一条」，再在这里处理');
  });

  it('已被接替的分支（ADMIN-US-256 AC#4）：两条出路是搬到更新后的分支与另存；都要在这条分支上做，同分支有结果不确定的请求时照常可用（D-29）；有未保存的输入时拦下；搬过去直接交给内核（有冲突时由内核开冲突处理）', async () => {
    const succeeded = divergedItem({
      id: 'succeeded:task-1',
      kind: 'succeeded',
      reason: '这条分支已在另一台设备更新，此设备还有 {v0} 项未推送的修改：可以搬到更新后的分支，或另存为新分支',
      values: { v0: 2 },
      remote: undefined,
      actions: [attentionActions['move-successor'], attentionActions.fork],
      details: [{ label: '更新后的分支', value: 's1' }],
      blocks: false
    });
    const { host, all, controller, workbench, settle, set } = setup({ scene: { attention: [succeeded] } });
    await settle();
    expect(all('attention-action').map(node => node.dataset['action'])).toEqual(['move-successor', 'fork']);
    expect(action(host, 'move-successor').textContent).toContain('把修改搬到更新后的分支');
    action(host, 'move-successor').click();
    await vi.waitFor(() => expect(workbench.attend).toHaveBeenCalledWith(succeeded, 'move-successor', {}));
    expect(document.querySelector('[data-testid="attention-discard-dialog"]')).toBeNull();
    set({ attention: [{ ...succeeded, branchId: 'task-2', branchName: '另一条' }] });
    expect(action(host, 'move-successor').getAttribute('aria-disabled')).toBe('true');
    expect(action(host, 'move-successor').title).toBe('先在分支菜单里切到分支「另一条」，再在这里处理');
    set({ attention: [succeeded, uncertainOf('upload', 'task-1').item] });
    expect(action(host, 'move-successor').getAttribute('aria-disabled')).toBeNull();
    set({ attention: [succeeded] });
    workbench.attend.mockClear();
    controller.ensureSaved.mockImplementation(() => {
      throw new Error('unsaved');
    });
    action(host, 'move-successor').click();
    await vi.waitFor(() => expect(controller.failure).toHaveBeenCalled());
    expect(workbench.attend).not.toHaveBeenCalled();
  });

  it('已合并分支上搬不动的修改（ADMIN-US-256 AC#7）：逐项选择后搬到新分支排在导出与放弃之前；不必先切到这条分支；有未保存的输入时拦下；点了直接交给内核（有冲突时由内核开冲突处理），不弹放弃的确认框；离线时停用并读出原因', async () => {
    const blocked = divergedItem({
      id: 'merged:task-2',
      kind: 'merged',
      subkind: 'blocked',
      branchId: 'task-2',
      branchName: '另一条',
      reason:
        '这条分支已合并，修改与主干新版本不一致，没有搬：{v0}。可以逐项选择后搬到新分支；或先导出清单，回到主干后重新录入需要保留的修改，再放弃这些修改',
      values: { v0: '「办公」的「说明」与本机主干不一致' },
      remote: undefined,
      actions: [attentionActions['move-resolve'], attentionActions.export, attentionActions.discard],
      details: [{ label: '变更请求', value: 'pr-1' }],
      blocks: false,
      relatesTo: 'pr-1'
    });
    const { host, all, controller, workbench, settle, set } = setup({ scene: { attention: [blocked] } });
    await settle();
    expect(all('attention-action').map(node => node.dataset['action'])).toEqual(['move-resolve', 'export', 'discard']);
    expect(action(host, 'move-resolve').textContent).toContain('逐项选择后搬到新分支');
    // 当前分支是 task-1：这条已合并的分支不是当前分支也可以做
    expect(action(host, 'move-resolve').getAttribute('aria-disabled')).not.toBe('true');
    action(host, 'move-resolve').click();
    await vi.waitFor(() => expect(workbench.attend).toHaveBeenCalledWith(blocked, 'move-resolve', {}));
    expect(document.querySelector('[data-testid="attention-discard-dialog"]')).toBeNull();
    workbench.attend.mockClear();
    controller.ensureSaved.mockImplementation(() => {
      throw new Error('unsaved');
    });
    action(host, 'move-resolve').click();
    await vi.waitFor(() => expect(controller.failure).toHaveBeenCalled());
    expect(workbench.attend).not.toHaveBeenCalled();
    controller.ensureSaved.mockReset();
    set({ attention: [blocked], online: false });
    expect(action(host, 'move-resolve').getAttribute('aria-disabled')).toBe('true');
    expect(action(host, 'move-resolve').title).toBe('当前离线。联网后可用；离线时不会发出请求');
    action(host, 'move-resolve').click();
    expect(workbench.attend).not.toHaveBeenCalled();
  });

  it('已合并分支不是当前分支时放弃修改（ADMIN-US-235 AC#4）：确认框逐条列出那条分支上将丢失的修改（读那条分支的清单），不是本页当前分支的', async () => {
    const blocked = divergedItem({
      id: 'merged:task-2',
      kind: 'merged',
      subkind: 'blocked',
      branchId: 'task-2',
      branchName: '另一条',
      reason: '这条分支已合并，修改与主干新版本不一致，没有搬：{v0}。',
      values: { v0: '「办公」的「说明」与本机主干不一致' },
      remote: undefined,
      actions: [attentionActions['move-resolve'], attentionActions.export, attentionActions.discard],
      details: [{ label: '变更请求', value: 'pr-1' }],
      blocks: false,
      relatesTo: 'pr-1'
    });
    const { host, controller, settle } = setup({ scene: { attention: [blocked] } });
    controller.branchRows.mockResolvedValue([
      {
        key: 'assets:AssetCategory:a',
        entity: 'AssetCategory',
        recordId: 'a',
        operation: 'update',
        before: { name: '办公' },
        after: { name: '办公室' },
        fields: ['name'],
        unchanged: false
      },
      {
        key: 'assets:AssetCategory:b',
        entity: 'AssetCategory',
        recordId: 'b',
        operation: 'insert',
        before: null,
        after: { name: '新增的' },
        fields: ['name'],
        unchanged: false
      }
    ]);
    await settle();
    action(host, 'discard').click();
    await vi.waitFor(() => expect(document.querySelectorAll('[data-testid="attention-discard-row"]').length).toBe(2));
    expect(controller.branchRows).toHaveBeenCalledWith('task-2');
    expect(
      [...document.querySelectorAll<HTMLElement>('[data-testid="attention-discard-row"]')].map(
        node => node.dataset['recordId']
      )
    ).toEqual(['a', 'b']);
  });

  it('离线时条目与计数照常，需要联网的动作保留、可聚焦并读出离线原因，点击不执行（AC#7）', async () => {
    const upload = uncertainOf('upload', 'task-1');
    const { host, q, workbench, settle } = setup({
      scene: { attention: [divergedItem(), upload.item], diverged: true, online: false }
    });
    await settle();
    expect(q('my-changes-attention-count')?.textContent).toBe('2');
    for (const id of ['fork', 'discard-follow', 'confirm', 'retry']) {
      const node = action(host, id);
      expect(node.getAttribute('aria-disabled'), id).toBe('true');
      expect(node.title, id).toBe('当前离线。联网后可用；离线时不会发出请求');
      node.click();
    }
    expect(workbench.attend).not.toHaveBeenCalled();
  });

  it('确认结果、重试与放弃直接交给内核；推送超过期限后的重新发送不再确认（送出的是同一个版本）（AC#5、AC#12、AC#13）', async () => {
    const upload = uncertainOf('upload', 'task-1', true);
    const fresh = uncertainOf('upload', 'task-1');
    const { host, workbench, controller, settle, set } = setup({ scene: { attention: [fresh.item] } });
    controller.requests = [upload.request];
    await settle();
    action(host, 'confirm').click();
    await vi.waitFor(() => expect(workbench.attend).toHaveBeenCalledWith(fresh.item, 'confirm', {}));
    action(host, 'retry').click();
    await vi.waitFor(() => expect(workbench.attend).toHaveBeenCalledWith(fresh.item, 'retry', {}));
    set({ attention: [upload.item] });
    action(host, 'resend').click();
    await vi.waitFor(() => expect(workbench.attend).toHaveBeenCalledWith(upload.item, 'resend', {}));
    expect(document.querySelector('[data-testid="attention-resend-dialog"]')).toBeNull();
    action(host, 'abandon').click();
    await vi.waitFor(() => expect(workbench.attend).toHaveBeenCalledWith(upload.item, 'abandon', {}));
  });

  it('不带版本的请求重新发送先确认：写明可能重复发表，给出查看该讨论的入口；取消零变化，确认后才发出（AC#13）', async () => {
    const comment = uncertainOf('thread', null, true);
    const { host, workbench, controller, navigate, settle } = setup({ scene: { attention: [comment.item] } });
    controller.requests = [comment.request];
    await settle();
    action(host, 'resend').click();
    const dialog = document.querySelector<HTMLElement>('[data-testid="attention-resend-dialog"]')!;
    expect(dialog.textContent).toContain('重新发送可能让它重复生效（例如重复发表同一条评论）');
    dialog.querySelector<HTMLButtonElement>('[data-testid="attention-resend-cancel"]')!.click();
    expect(workbench.attend).not.toHaveBeenCalled();
    action(host, 'resend').click();
    document.querySelector<HTMLButtonElement>('[data-testid="attention-resend-view"]')!.click();
    expect(navigate).toHaveBeenCalledWith('/pull/pr-1');
    action(host, 'resend').click();
    document.querySelector<HTMLButtonElement>('[data-testid="attention-resend-confirm"]')!.click();
    await vi.waitFor(() => expect(workbench.attend).toHaveBeenCalledWith(comment.item, 'resend', {}));
  });
});

describe('本机副本需要修复的条目（ADMIN-US-236）', () => {
  const action = (host: HTMLElement, id: string) =>
    host.querySelector<HTMLButtonElement>(`[data-testid="attention-action"][data-action="${id}"]`)!;
  const dialogOf = () => document.querySelector<HTMLElement>('[data-testid="attention-move-mirror-dialog"]');
  const mirrorItem = localCopyItem({ subkind: 'mirror', cause: 'mirror-write', at: 1, count: 2 });
  const reloadItem = localCopyItem({
    subkind: 'reload',
    unfinished: false,
    cause: 'precondition_mismatch',
    at: 2,
    unpushed: 3,
    branches: ['调整报价'],
    current: null,
    branchId: null,
    commitId: null
  });

  it('「搬到新分支」先开确认框：写明搬几条、新分支名是「找回」加日期时间、搬完回到原来的位置；返回不执行；确认后带着确认框里的名称交给内核并写出结果', async () => {
    const { host, q, workbench, settle } = setup({ scene: { attention: [mirrorItem] } });
    await settle();
    const card = q('attention-item')!;
    expect(card.dataset['kind']).toBe('local-copy');
    expect(card.dataset['subkind']).toBe('mirror');
    expect(card.textContent).toContain('有 2 条修改存到了不该存的位置，修改没有丢');
    action(host, 'move-mirror').click();
    const dialog = dialogOf()!;
    const name = dialog.querySelector('[data-testid="mirror-move-confirm"] [data-user-content]')!.textContent!;
    expect(name).toMatch(/^找回 \S/);
    expect(dialog.querySelector('[data-testid="mirror-move-confirm"]')?.textContent).toBe(
      `把这 2 条修改搬到新分支「${name}」？搬完回到原来的位置；全程在此设备上完成，不需要联网`
    );
    expect(dialog.querySelector('[data-testid="mirror-move-unsaved"]')).toBeNull();
    dialog.querySelector<HTMLButtonElement>('[data-testid="mirror-move-cancel"]')!.click();
    await vi.waitFor(() => expect(dialogOf()).toBeNull());
    expect(workbench.attend).not.toHaveBeenCalled();
    action(host, 'move-mirror').click();
    const again = dialogOf()!;
    const shown = again.querySelector('[data-testid="mirror-move-confirm"] [data-user-content]')!.textContent;
    again.querySelector<HTMLButtonElement>('[data-testid="mirror-move-accept"]')!.click();
    await vi.waitFor(() => expect(workbench.attend).toHaveBeenCalledWith(mirrorItem, 'move-mirror', { name: shown }));
    await vi.waitFor(() => expect(q('attention-result')?.textContent).toBe('已完成'));
    expect(dialogOf()).toBeNull();
  });

  it('有未保存的输入时「搬到新分支」被拦下、不开确认框，交给控制器提示', async () => {
    const { host, controller, workbench, settle } = setup({ scene: { attention: [mirrorItem] } });
    await settle();
    controller.ensureSaved.mockImplementation(() => {
      throw new Error('unsaved');
    });
    action(host, 'move-mirror').click();
    await vi.waitFor(() => expect(controller.failure).toHaveBeenCalledOnce());
    expect(dialogOf()).toBeNull();
    expect(workbench.attend).not.toHaveBeenCalled();
  });

  it('动作的停用原因读内核给的：搬到新分支没有编辑权时停用并读出原因，重新载入写明本页不能移除副本，点了都不执行；离线时内核的原因仍先读出、不写联网后可用，内核放行时重新载入写离线，搬到新分支不需要联网', async () => {
    const { host, workbench, settle, set } = setup({ scene: { attention: [mirrorItem, reloadItem] } });
    workbench.localCopyBlocked.mockImplementation((_item, id) =>
      id === 'move-mirror' ?
        '没有编辑权，修改放不回分支：重新载入本机副本时可以先导出再放弃'
      : '此页面不能移除工作台副本，无法重新载入本机副本'
    );
    set({});
    await settle();
    expect(workbench.localCopyBlocked).toHaveBeenCalledWith(mirrorItem, 'move-mirror');
    expect(action(host, 'move-mirror').getAttribute('aria-disabled')).toBe('true');
    expect(action(host, 'move-mirror').title).toBe('没有编辑权，修改放不回分支：重新载入本机副本时可以先导出再放弃');
    expect(action(host, 'reload').getAttribute('aria-disabled')).toBe('true');
    expect(action(host, 'reload').title).toBe('此页面不能移除工作台副本，无法重新载入本机副本');
    action(host, 'move-mirror').click();
    action(host, 'reload').click();
    expect(dialogOf()).toBeNull();
    expect(workbench.attend).not.toHaveBeenCalled();
    // 离线：内核的原因联网之后照旧成立，仍先读出它，不写「联网后可用」
    set({ online: false });
    expect(action(host, 'reload').title).toBe('此页面不能移除工作台副本，无法重新载入本机副本');
    expect(action(host, 'reload').title).not.toContain('联网后可用');
    // 内核放行时需要联网的重新载入离线写离线；搬到新分支不需要联网
    workbench.localCopyBlocked.mockReturnValue(null);
    set({ online: false });
    expect(action(host, 'reload').title).toBe('当前离线。联网后可用；离线时不会发出请求');
    expect(action(host, 'move-mirror').getAttribute('aria-disabled')).toBeNull();
  });

  it('重新载入本机副本（ADMIN-US-236 步骤二）：点它开修复对话框、不经内核的 attend；本页有未保存的输入时不开、交给控制器提示', async () => {
    const { host, workbench, controller, settle, set } = setup({ scene: { attention: [reloadItem] } });
    workbench.localCopyBlocked.mockReturnValue(null);
    set({});
    await settle();
    action(host, 'reload').click();
    await settle();
    expect(controller.reloadCopy).toHaveBeenCalledOnce();
    expect(document.querySelector('[data-testid="repair-dialog"]')).not.toBeNull();
    expect(workbench.attend).not.toHaveBeenCalled();
    document.querySelector('[data-testid="repair-dialog"]')!.remove();
    const refused = new CollaborationError('unsaved', '有未保存的输入');
    controller.reloadCopy.mockImplementationOnce(() => {
      throw refused;
    });
    action(host, 'reload').click();
    await settle();
    expect(controller.failure).toHaveBeenCalledWith(refused);
    expect(document.querySelector('[data-testid="repair-dialog"]')).toBeNull();
  });
});

describe('退出确认里「先去推送」落在本页（ADMIN-US-234 AC#1）', () => {
  const key = 'admin-collaboration-goto-push:u1';

  it('已在工作台里时，页面挂载就切到记下的那条分支，读一次即清；已在那条分支上时不切', () => {
    window.sessionStorage.setItem(key, 'task-2');
    const first = setup();
    expect(first.controller.openTask).toHaveBeenCalledExactlyOnceWith('task-2');
    expect(window.sessionStorage.getItem(key)).toBeNull();
    first.dispose();
    window.sessionStorage.setItem(key, 'task-1');
    const second = setup();
    expect(second.controller.openTask).not.toHaveBeenCalled();
    expect(window.sessionStorage.getItem(key)).toBeNull();
  });

  it('工作台还在首次载入时不取，留给内核进入工作台之后读', () => {
    window.sessionStorage.setItem(key, 'task-2');
    const { controller } = setup({
      controller: loading => {
        loading.spaceLoading = true;
      }
    });
    expect(controller.openTask).not.toHaveBeenCalled();
    expect(window.sessionStorage.getItem(key)).toBe('task-2');
  });

  it('没有记下分支时什么都不做', () => {
    const { controller } = setup();
    expect(controller.openTask).not.toHaveBeenCalled();
  });
});
