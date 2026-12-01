import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { versionLabel } from './format.js';
import { spacePath } from './space-directory.js';
import { mountSyncGroup, type SyncGroupSource } from './sync-group.js';
import { assertSyncGroupContract, installSyncGroupFixture } from './sync-group.testing.js';
import { syncDisabledReason, type SyncReasonState } from './sync-reasons.js';
import type { SyncCenterPanel, SyncWorkbenchState } from './sync-workbench.js';
import { defaultSyncWorkbench, resetSyncWorkbenches } from './sync-workbench.js';

let window: Window;
beforeEach(() => {
  window = new Window({ url: 'https://app.test/space' });
  for (const name of ['document', 'HTMLElement', 'Node'] as const) vi.stubGlobal(name, window[name]);
  vi.stubGlobal('window', window);
});
afterEach(() => vi.unstubAllGlobals());

const reasonState: SyncReasonState = {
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
  pushable: 3
};

/** 一个可变的内核替身：改 `patch` 后调 `emit()`。 */
function source(initial: Partial<SyncReasonState> = {}) {
  const listeners = new Set<() => void>();
  const push = vi.fn(async () => undefined);
  const pull = vi.fn(async () => undefined);
  const toggleCenter = vi.fn();
  let reasons = { ...reasonState, ...initial };
  let extra: Partial<SyncWorkbenchState> = {};
  let panel: SyncCenterPanel | undefined;
  const fake: SyncGroupSource & {
    emit(): void;
    set(next: Partial<SyncReasonState>, more?: Partial<SyncWorkbenchState>): void;
  } = {
    get state(): SyncWorkbenchState {
      return {
        space: { teamId: 't', appId: 'a', name: '资产团队' },
        branch: null,
        online: reasons.online,
        session: 'active',
        running: reasons.running,
        round: 0,
        pushable: reasons.pushable,
        pullable: null,
        checkedAt: null,
        lastResult: null,
        attention: [],
        centerOpen: false,
        pushDisabledReason: syncDisabledReason('push', reasons),
        pullDisabledReason: syncDisabledReason('pull', reasons),
        push,
        pull,
        toggleCenter,
        ...extra
      };
    },
    get centerPanel() {
      return panel;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    emit() {
      for (const listener of listeners) listener();
    },
    set(next, more = {}) {
      reasons = { ...reasons, ...next };
      extra = { ...extra, ...more };
      this.emit();
    }
  };
  return {
    fake,
    push,
    pull,
    toggleCenter,
    register(value: SyncCenterPanel) {
      panel = value;
      fake.emit();
    }
  };
}

const media =
  (matches = false) =>
  () => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() });

function mount(
  initial: Partial<SyncReasonState> = {},
  options: { narrow?: boolean; mobile?: boolean; navigate?: (path: string) => void } = {}
) {
  const host = document.createElement('div');
  document.body.append(host);
  const workbench = source(initial);
  let mobile = options.mobile ?? false;
  const mobileListeners = new Set<() => void>();
  const dispose = mountSyncGroup(host, {
    workbench: workbench.fake,
    matchMedia: media(options.narrow),
    navigate: options.navigate,
    mobile: {
      get value() {
        return mobile;
      },
      subscribe: listener => {
        mobileListeners.add(listener);
        return () => mobileListeners.delete(listener);
      }
    }
  });
  const q = (testid: string) => host.querySelector<HTMLElement>(`[data-testid="${testid}"]`);
  const setMobile = (value: boolean) => {
    mobile = value;
    for (const listener of mobileListeners) listener();
  };
  return { host, workbench, dispose, q, setMobile };
}

describe('顶栏同步组（ADMIN-US-227）', () => {
  it('组内自左向右是状态标识、拉取、推送；没有面板登记时没有同步中心开关', () => {
    const { q } = mount();
    const group = q('workbench-sync-group')!;
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-label')).toBe('推送与拉取');
    const order = [...group.querySelectorAll<HTMLElement>('[data-testid]')].map(node => node.dataset['testid']);
    expect(order.slice(0, 4)).toEqual(['sync-status', 'sync-pull', 'sync-push', 'sync-pushable-count']);
    expect(q('sync-center-toggle')).toBeNull();
    expect(q('sync-status')!.textContent).toBe('在线');
    expect(q('sync-pushable-count')!.textContent).toBe('3');
    expect(q('sync-pullable-count')).toBeNull();
  });

  it('不可用的按钮保留在原位、可聚焦并关联原因；点击不调用命令', () => {
    const { q, workbench } = mount({ pushable: 0 });
    const push = q('sync-push')!;
    expect(push.getAttribute('aria-disabled')).toBe('true');
    expect((push as HTMLButtonElement).disabled).toBe(false);
    const describedBy = push.getAttribute('aria-describedby')!;
    expect(document.getElementById(describedBy)!.textContent).toBe('没有可推送的修改。保存修改后可推送');
    push.click();
    expect(workbench.push).not.toHaveBeenCalled();
    expect(q('sync-pull')!.hasAttribute('aria-disabled')).toBe(false);
    q('sync-pull')!.click();
    expect(workbench.pull).toHaveBeenCalledOnce();
  });

  it('离线时状态标识写「离线」，两个按钮都停用并写明原因', () => {
    const { q } = mount({ online: false });
    expect(q('sync-status')!.textContent).toBe('离线');
    expect(q('sync-pull')!.getAttribute('aria-disabled')).toBe('true');
    expect(q('sync-push')!.getAttribute('aria-disabled')).toBe('true');
  });

  it('进行中：状态标识写「同步中」；两个按钮都不可用', () => {
    const { q, workbench } = mount();
    workbench.fake.set({ running: 'push' });
    expect(q('sync-status')!.textContent).toBe('同步中');
    expect(q('sync-pull')!.getAttribute('aria-disabled')).toBe('true');
    expect(q('sync-push')!.getAttribute('aria-disabled')).toBe('true');
  });

  it('面板登记后出现同步中心开关，排在推送之后，aria-controls 指向面板、aria-expanded 反映开合', () => {
    const { q, workbench } = mount();
    workbench.register({ id: 'sync-center-panel', setOpen: vi.fn() });
    const toggle = q('sync-center-toggle')!;
    expect(toggle.getAttribute('aria-controls')).toBe('sync-center-panel');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(q('sync-push')!.compareDocumentPosition(toggle) & window.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    toggle.click();
    expect(workbench.toggleCenter).toHaveBeenCalledOnce();
    workbench.fake.set({}, { centerOpen: true });
    expect(q('sync-center-toggle')!.getAttribute('aria-expanded')).toBe('true');
  });

  it('data-sync-round 跟随轮次；结果提示带轮次号与成败，保留到被关闭', () => {
    const { q, workbench } = mount();
    expect(q('workbench-sync-group')!.dataset['syncRound']).toBe('0');
    workbench.fake.set(
      {},
      {
        round: 1,
        lastResult: {
          round: 1,
          command: 'pull',
          kind: 'failure',
          message: '拉取没有完成：服务端出错。可以再拉取一次',
          branchHead: null
        }
      }
    );
    const result = q('sync-result')!;
    expect(q('workbench-sync-group')!.dataset['syncRound']).toBe('1');
    expect(result.dataset['source']).toBe('sync-round-1');
    expect(result.dataset['kind']).toBe('failure');
    expect(result.getAttribute('role')).toBe('alert');
    workbench.fake.set(
      {},
      {
        round: 2,
        lastResult: { round: 2, command: 'push', kind: 'success', message: '已推送 3 条记录的修改', branchHead: null }
      }
    );
    expect(q('sync-result')!.getAttribute('role')).toBe('status');
    expect(q('sync-result')!.dataset['source']).toBe('sync-round-2');
    q('sync-result')!.querySelector('button')!.click();
    expect(q('sync-result')).toBeNull();
  });

  it('拉取结果：带落地后的主干头，写明增删改条数，逐个列出「合并：〈标题〉」、合并人与时间，标题是用户内容；超出上限写明其余数量；「查看本次更新」跳到实体页的记录清单（ADMIN-US-230 AC#2、AC#11）', () => {
    const navigate = vi.fn();
    const { q, host, workbench } = mount({}, { navigate });
    const space = spacePath({ teamId: 't', appId: 'a' }, 'entities');
    window.happyDOM.setURL(`https://app.test${space}/assets/Asset`);
    const label = versionLabel({ kind: 'merge', message: 'Merge 调价', authorId: 'u2' }, [
      { id: 'u2', email: 'merger@example.com' }
    ]);
    workbench.fake.set(
      {},
      {
        round: 1,
        lastResult: {
          round: 1,
          command: 'pull',
          kind: 'success',
          message: '已拉取 25 个主干版本',
          branchHead: null,
          mainHead: 'm25',
          pull: {
            versions: [{ id: 'm25', parentId: 'm24', authorId: 'u2', label, createdAt: Date.now() }],
            more: 5,
            added: 3,
            modified: 1,
            removed: 2,
            updated: new Map([['assets/Asset', ['a1']]])
          }
        }
      }
    );
    const result = q('sync-result')!;
    expect(result.dataset['mainHead']).toBe('m25');
    expect(result.textContent).toContain('新增 3 条、修改 1 条、删除 2 条记录');
    expect(result.textContent).toContain('还有 5 个版本，可在历史里查看');
    const row = q('pull-version')!;
    expect(row.dataset).toMatchObject({ versionId: 'm25', authorId: 'u2', parentId: 'm24' });
    expect(row.textContent).toContain('合并：调价');
    expect(row.textContent).toContain('合并人：merger@example.com');
    expect(row.textContent).not.toContain('Merge');
    expect(row.querySelector('[data-user-content]')!.textContent).toBe('调价');
    expect(row.querySelector('time')).not.toBeNull();
    q('pull-show-updates')!.click();
    expect(navigate).toHaveBeenCalledWith(expect.stringMatching(new RegExp(`^${space}/assets/Asset\\?filter=`)));
    // 不给导航时没有入口
    host.remove();
    const bare = mount();
    bare.workbench.fake.set({}, { round: 1, lastResult: workbench.fake.state.lastResult });
    expect(bare.q('pull-version')).not.toBeNull();
    expect(bare.q('pull-show-updates')).toBeNull();
  });

  it('拉取按钮标明上次检查时间；离线停用时原因与上次检查时间都在，徽标保留上次的数值（ADMIN-US-230 AC#6）', () => {
    const { q, workbench } = mount();
    expect(q('sync-pull')!.dataset['checkedAt']).toBeUndefined();
    const at = Date.now() - 120_000;
    workbench.fake.set({ online: false }, { pullable: 2, checkedAt: at });
    const pull = q('sync-pull')!;
    expect(pull.dataset['checkedAt']).toBe(new Date(at).toISOString());
    expect(pull.title).toContain('离线');
    expect(pull.title).toContain('上次检查：');
    expect(pull.getAttribute('aria-description')).toContain('上次检查：');
    expect(q('sync-pullable-count')!.textContent).toBe('2');
  });

  it('下一轮开始时上一轮的结果提示消失', () => {
    const { q, workbench } = mount();
    workbench.fake.set(
      {},
      { round: 1, lastResult: { round: 1, command: 'push', kind: 'success', message: '已推送', branchHead: null } }
    );
    expect(q('sync-result')).not.toBeNull();
    workbench.fake.set({ running: 'pull' });
    expect(q('sync-result')).toBeNull();
  });

  it('折叠级别：宽屏 0、窄于 1024 为 1（部件不变）、移动端 2（收成一个按钮，徽标为待推送数并读出两个数）', () => {
    expect(mount().q('workbench-sync-group')!.dataset['collapse']).toBe('0');
    const narrow = mount({}, { narrow: true });
    expect(narrow.q('workbench-sync-group')!.dataset['collapse']).toBe('1');
    expect(narrow.q('sync-push')).not.toBeNull();
    const phone = mount({}, { mobile: true });
    expect(phone.q('workbench-sync-group')!.dataset['collapse']).toBe('2');
    const collapsed = phone.q('sync-collapsed')!;
    expect(collapsed.textContent).toContain('3');
    expect(collapsed.getAttribute('aria-label')).toBe('推送与拉取：待推送 3 条记录，待拉取尚未检查');
    expect(phone.q('sync-push')).toBeNull();
    collapsed.click();
    expect(phone.q('sync-push')).not.toBeNull();
    expect(phone.q('sync-collapsed')!.getAttribute('aria-expanded')).toBe('true');
  });

  it('移动端判定变化时重绘折叠级别', () => {
    const { q, setMobile } = mount();
    setMobile(true);
    expect(q('workbench-sync-group')!.dataset['collapse']).toBe('2');
    setMobile(false);
    expect(q('workbench-sync-group')!.dataset['collapse']).toBe('0');
  });

  it('重绘后焦点留在同名按钮上；卸载后清空容器、不再随内核重绘', () => {
    const { q, host, workbench, dispose } = mount();
    q('sync-pull')!.focus();
    workbench.fake.set({ pushable: 5 });
    expect((document.activeElement as HTMLElement).dataset['testid']).toBe('sync-pull');
    dispose();
    expect(host.childElementCount).toBe(0);
    workbench.fake.set({ pushable: 6 });
    expect(host.childElementCount).toBe(0);
  });
});

describe('内置同步组通过 testid 契约用例（ADMIN-US-227 AC#6）', () => {
  afterEach(() => resetSyncWorkbenches());

  it('五组断言：标识与属性、停用标记与原因、轮次、折叠级别、键盘可达', async () => {
    const fixture = installSyncGroupFixture();
    const host = document.createElement('div');
    document.body.append(host);
    let narrow = false;
    let mobile = false;
    const mobileListeners = new Set<() => void>();
    const mediaListeners = new Set<() => void>();
    mountSyncGroup(host, {
      workbench: defaultSyncWorkbench(),
      // 只实现同步组用到的成员；MediaQueryList 的监听签名有多个重载，替身按最简单的那个写
      matchMedia: () =>
        ({
          get matches() {
            return narrow;
          },
          addEventListener: (_type: string, listener: () => void) => void mediaListeners.add(listener),
          removeEventListener: (_type: string, listener: () => void) => void mediaListeners.delete(listener)
        }) as unknown as MediaQueryList,
      mobile: {
        get value() {
          return mobile;
        },
        subscribe: listener => {
          mobileListeners.add(listener);
          return () => mobileListeners.delete(listener);
        }
      }
    });
    await assertSyncGroupContract({
      host,
      fixture,
      settle: async () => undefined,
      setCollapse: level => {
        narrow = level >= 1;
        mobile = level === 2;
        for (const listener of [...mediaListeners, ...mobileListeners]) listener();
      }
    });
  });
});
