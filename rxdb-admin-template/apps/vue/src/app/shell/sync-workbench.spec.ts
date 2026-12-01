import { defaultSyncWorkbench } from '@rxdb-admin-template/collaboration';
import {
  assertSpaceAccessBinding,
  assertSyncWorkbenchBinding,
  installSpaceAccessFixture,
  resetSyncWorkbenches,
  spaceAccessFixtures
} from '@rxdb-admin-template/collaboration/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { effectScope, isRef, type EffectScope } from 'vue';
import { useSpaceAccess, useSyncWorkbench } from './sync-workbench';

/** 在一个作用域里调用绑定；作用域由调用方在用例结束时停止。 */
function inScope<T>(scope: EffectScope, bind: () => T): T {
  const result = scope.run(bind);
  if (result === undefined) throw new Error('作用域已停止，绑定没有运行');
  return result;
}

/** 记下内核上的每次订阅与取消订阅，用来确认作用域停止后不再挂着监听。 */
function watchSubscriptions(): { subscribed: () => number; unsubscribed: () => number } {
  const workbench = defaultSyncWorkbench();
  const subscribe = workbench.subscribe.bind(workbench);
  let subscribed = 0;
  let unsubscribed = 0;
  vi.spyOn(workbench, 'subscribe').mockImplementation(listener => {
    subscribed++;
    const stop = subscribe(listener);
    return () => {
      unsubscribed++;
      return stop();
    };
  });
  return { subscribed: () => subscribed, unsubscribed: () => unsubscribed };
}

describe('Vue 同步工作台绑定（ADMIN-US-227 AC#5）', () => {
  let current: EffectScope | undefined;
  /** 每个用例一个新作用域，结束时停止。 */
  const fresh = (): EffectScope => (current = effectScope());

  afterEach(() => {
    current?.stop();
    current = undefined;
    vi.restoreAllMocks();
    resetSyncWorkbenches();
  });

  it('useSyncWorkbench、useSpaceAccess 零入参，返回键与内核键清单相同，状态键是 ComputedRef，命令是函数', () => {
    const active = fresh();
    assertSyncWorkbenchBinding(
      {
        where: 'vue/shell/sync-workbench.ts › useSyncWorkbench',
        binding: useSyncWorkbench,
        result: inScope(active, () => useSyncWorkbench())
      },
      isRef
    );
    assertSpaceAccessBinding(
      {
        where: 'vue/shell/sync-workbench.ts › useSpaceAccess',
        binding: useSpaceAccess,
        result: inScope(active, () => useSpaceAccess())
      },
      isRef
    );
  });

  it('内核快照变化时计算属性跟随：登记同步中心面板后切换，centerOpen 变为 true', () => {
    const workbench = inScope(fresh(), () => useSyncWorkbench());
    expect(workbench.centerOpen.value).toBe(false);
    defaultSyncWorkbench().registerCenterPanel({ id: 'p', setOpen: () => undefined });
    workbench.toggleCenter();
    expect(workbench.centerOpen.value).toBe(true);
  });

  it('六个授权快照夹具下 useSpaceAccess 读到的角色依次为管理员、合并者、编辑者、审核者、只读成员、自定义（AC#5）', () => {
    const roles = spaceAccessFixtures.map(fixture => {
      installSpaceAccessFixture(fixture.permissions);
      const scope = fresh();
      const role = inScope(scope, () => useSpaceAccess()).role.value;
      scope.stop();
      resetSyncWorkbenches();
      return role;
    });
    expect(roles).toEqual(['admin', 'merger', 'editor', 'reviewer', 'viewer', 'custom']);
  });

  it('没有进入空间时 useSpaceAccess 读到未知授权：没有角色，任何权限为否', () => {
    const access = inScope(fresh(), () => useSpaceAccess());
    expect(access.space.value).toBeNull();
    expect(access.status.value).toBe('unknown');
    expect(access.role.value).toBeNull();
    expect(access.permissions.value).toEqual([]);
    expect(access.can('edit')).toBe(false);
  });

  it('作用域停止时取消在内核上的订阅，之后计算属性不再变化', () => {
    const subscriptions = watchSubscriptions();
    const active = fresh();
    const workbench = inScope(active, () => useSyncWorkbench());
    inScope(active, () => useSpaceAccess());
    expect(subscriptions.subscribed()).toBe(2);
    active.stop();
    expect(subscriptions.unsubscribed()).toBe(2);
    defaultSyncWorkbench().registerCenterPanel({ id: 'p', setOpen: () => undefined });
    defaultSyncWorkbench().state.toggleCenter();
    expect(workbench.centerOpen.value).toBe(false);
  });

  it('不在组件 setup 或作用域里调用时报错，不留下订阅', () => {
    const subscriptions = watchSubscriptions();
    expect(() => useSyncWorkbench()).toThrow();
    expect(() => useSpaceAccess()).toThrow();
    expect(subscriptions.subscribed()).toBe(0);
  });
});
