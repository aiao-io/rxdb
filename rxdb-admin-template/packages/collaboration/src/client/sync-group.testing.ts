/**
 * 顶栏同步组的 testid 契约用例（ADMIN-US-227 AC#6）：内置同步组与三端替换示例跑同一份，五组断言——标识与属性、停用标记与原因、
 * 轮次、折叠级别、键盘可达。只给测试用，经 `@rxdb-admin-template/collaboration/testing` 导出；不进词条门禁的扫描范围。
 *
 * 被测的同步组只经内核取状态与命令：契约在缺省接口前缀上装一个可操纵的内核替身（{@link installSyncGroupFixture}），
 * 调用方用它渲染自己的同步组，再把容器交给 {@link assertSyncGroupContract}。
 */
import { syncDisabledReason, type SyncReasonState } from './sync-reasons.js';
import {
  installSyncWorkbench,
  type SpaceAccessState,
  type SyncCenterPanel,
  type SyncWorkbenchState
} from './sync-workbench.js';

/** 可操纵的现场：停用原因的输入、轮次与结果、折叠级别。 */
export interface SyncGroupFixtureState extends SyncReasonState {
  readonly round: number;
  readonly lastResult: SyncWorkbenchState['lastResult'];
  readonly centerOpen: boolean;
}

/** 内核替身与操纵它的入口。 */
export interface SyncGroupFixture {
  /** 改现场并通知订阅者 */
  set(next: Partial<SyncGroupFixtureState>): void;
  /** 登记一个测试面板（之后才出现同步中心开关） */
  registerPanel(id: string): void;
  /** 推送、拉取被调用的次数 */
  readonly calls: { push: number; pull: number; toggleCenter: number };
}

const initial: SyncGroupFixtureState = {
  online: true,
  sessionExpired: false,
  databaseOpen: true,
  grants: 'known',
  canEdit: true,
  role: 'editor',
  schema: 'ok',
  running: null,
  pendingRequest: false,
  branchClosed: null,
  pushable: 3,
  round: 0,
  lastResult: null,
  centerOpen: false
};

/**
 * 在缺省接口前缀（`/collaboration-api`）上装一个内核替身：`defaultSyncWorkbench()` 与三端绑定随后拿到的都是它。
 * 用例结束调 `resetSyncWorkbenches()`。
 *
 * @returns 操纵替身的入口
 */
export function installSyncGroupFixture(): SyncGroupFixture {
  let current = initial;
  let panel: SyncCenterPanel | undefined;
  const listeners = new Set<() => void>();
  const calls = { push: 0, pull: 0, toggleCenter: 0 };
  const commands = {
    push: async () => void calls.push++,
    pull: async () => void calls.pull++,
    toggleCenter: () => void calls.toggleCenter++
  };
  const emit = () => {
    for (const listener of [...listeners]) listener();
  };
  let snapshot = compose(current, commands);
  installSyncWorkbench('/collaboration-api', {
    get state() {
      return snapshot;
    },
    get access(): SpaceAccessState {
      return { space: null, status: 'unknown', permissions: [], role: null, can: () => false };
    },
    get centerPanel() {
      return panel;
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispose() {
      listeners.clear();
    }
  });
  return {
    calls,
    set(next) {
      current = { ...current, ...next };
      snapshot = compose(current, commands);
      emit();
    },
    registerPanel(id) {
      panel = { id, setOpen: () => undefined };
      emit();
    }
  };
}

function compose(
  state: SyncGroupFixtureState,
  commands: Pick<SyncWorkbenchState, 'push' | 'pull' | 'toggleCenter'>
): SyncWorkbenchState {
  return Object.freeze({
    space: { teamId: 'fixture-team', appId: 'fixture-app', name: 'fixture' },
    branch: null,
    online: state.online,
    session: state.sessionExpired ? 'expired' : 'active',
    running: state.running,
    round: state.round,
    pushable: state.pushable,
    pullable: null,
    checkedAt: null,
    lastResult: state.lastResult,
    attention: [],
    centerOpen: state.centerOpen,
    pushDisabledReason: syncDisabledReason('push', state),
    pullDisabledReason: syncDisabledReason('pull', state),
    ...commands
  });
}

/** 契约用例要的被测环境：容器、内核替身，以及让被测同步组进入某个折叠级别的方法。 */
export interface SyncGroupUnderTest {
  /** 被测同步组所在的容器（已渲染） */
  readonly host: HTMLElement;
  readonly fixture: SyncGroupFixture;
  /** 让视口进入某个折叠级别（各端用各自的方式：媒体查询替身、外壳移动端判定） */
  readonly setCollapse: (level: 0 | 1 | 2) => void | Promise<void>;
  /** 等被测同步组按最新现场重绘完（框架的变更检测或微任务） */
  readonly settle: () => Promise<void>;
}

/**
 * 跑五组断言；不符时抛出，消息写明哪一组、哪一处。
 *
 * @param subject - 被测环境
 */
export async function assertSyncGroupContract(subject: SyncGroupUnderTest): Promise<void> {
  const { host, fixture, settle } = subject;
  const q = (testid: string) => host.querySelector<HTMLElement>(`[data-testid="${testid}"]`);
  const expectTrue = (condition: boolean, message: string) => {
    if (!condition) throw new Error(`同步组契约：${message}`);
  };

  // 一、标识与属性
  fixture.set({ pushable: 3, running: null, online: true, round: 0, lastResult: null });
  await settle();
  const group = q('workbench-sync-group');
  expectTrue(!!group, '标识与属性：没有 workbench-sync-group');
  expectTrue(group!.getAttribute('role') === 'group', '标识与属性：容器不是 role="group"');
  expectTrue(group!.getAttribute('aria-label') === '推送与拉取', '标识与属性：容器的可访问名称不是「推送与拉取」');
  for (const testid of ['sync-status', 'sync-pull', 'sync-push']) expectTrue(!!q(testid), `标识与属性：没有 ${testid}`);
  expectTrue(q('sync-pushable-count')?.textContent === '3', '标识与属性：sync-pushable-count 不是 3');
  expectTrue(!q('sync-pullable-count'), '标识与属性：↓N 未知时不该渲染 sync-pullable-count');
  expectTrue(!q('sync-center-toggle'), '标识与属性：没有面板登记时不该有 sync-center-toggle');
  fixture.registerPanel('contract-panel');
  await settle();
  expectTrue(
    q('sync-center-toggle')?.getAttribute('aria-controls') === 'contract-panel',
    '标识与属性：sync-center-toggle 的 aria-controls 没有指向面板'
  );

  // 二、停用标记与原因
  fixture.set({ pushable: 0 });
  await settle();
  const push = q('sync-push')!;
  expectTrue(
    push.getAttribute('aria-disabled') === 'true',
    '停用标记：没有可推送的修改时 sync-push 不是 aria-disabled'
  );
  expectTrue(!(push as HTMLButtonElement).disabled, '停用标记：不该用原生 disabled（要保留焦点）');
  const reason = host.ownerDocument.getElementById(push.getAttribute('aria-describedby') ?? '');
  expectTrue(!!reason?.textContent?.includes('没有可推送的修改'), '停用标记：aria-describedby 没有指向原因');
  push.click();
  await settle();
  expectTrue(fixture.calls.push === 0, '停用标记：停用时点击仍调用了推送');

  // 三、轮次
  fixture.set({
    round: 2,
    lastResult: { round: 2, command: 'push', kind: 'success', message: '已推送 3 条记录的修改', branchHead: null }
  });
  await settle();
  expectTrue(q('workbench-sync-group')?.dataset['syncRound'] === '2', '轮次：data-sync-round 没有跟随轮次');
  expectTrue(
    q('sync-result')?.dataset['source'] === 'sync-round-2',
    '轮次：sync-result 的 data-source 不是 sync-round-2'
  );
  expectTrue(q('sync-result')?.dataset['kind'] === 'success', '轮次：sync-result 的 data-kind 不是 success');

  // 四、折叠级别
  fixture.set({ pushable: 3 });
  for (const level of [0, 1, 2] as const) {
    await subject.setCollapse(level);
    await settle();
    expectTrue(
      q('workbench-sync-group')?.dataset['collapse'] === String(level),
      `折叠级别：data-collapse 不是 ${level}`
    );
  }
  expectTrue(!!q('sync-collapsed'), '折叠级别：级别 2 没有 sync-collapsed');
  await subject.setCollapse(0);
  await settle();

  // 五、键盘可达：可交互部件都能聚焦
  for (const testid of ['sync-pull', 'sync-push', 'sync-center-toggle']) {
    const node = q(testid)!;
    node.focus();
    expectTrue(host.ownerDocument.activeElement === node, `键盘可达：${testid} 不能聚焦`);
  }
}
