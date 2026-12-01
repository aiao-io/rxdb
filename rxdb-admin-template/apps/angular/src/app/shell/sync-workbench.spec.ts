import {
  createEnvironmentInjector,
  EnvironmentInjector,
  isSignal,
  provideZonelessChangeDetection
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { defaultSyncWorkbench } from '@rxdb-admin-template/collaboration';
import {
  assertSpaceAccessBinding,
  assertSyncWorkbenchBinding,
  installSpaceAccessFixture,
  resetSyncWorkbenches,
  spaceAccessFixtures
} from '@rxdb-admin-template/collaboration/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSpaceAccess, useSyncWorkbench } from './sync-workbench';

/** 记下内核上的每次订阅与取消订阅，用来确认注入器销毁后不再挂着监听。 */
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

describe('Angular 同步工作台绑定（ADMIN-US-227 AC#5）', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    resetSyncWorkbenches();
  });

  it('useSyncWorkbench、useSpaceAccess 零入参，返回键与内核键清单相同，状态键是 Signal，命令是函数', () => {
    assertSyncWorkbenchBinding(
      {
        where: 'angular/shell/sync-workbench.ts › useSyncWorkbench',
        binding: useSyncWorkbench,
        result: TestBed.runInInjectionContext(() => useSyncWorkbench())
      },
      isSignal
    );
    assertSpaceAccessBinding(
      {
        where: 'angular/shell/sync-workbench.ts › useSpaceAccess',
        binding: useSpaceAccess,
        result: TestBed.runInInjectionContext(() => useSpaceAccess())
      },
      isSignal
    );
  });

  it('内核快照变化时 Signal 跟随：登记同步中心面板后切换，centerOpen 变为 true', () => {
    const workbench = TestBed.runInInjectionContext(() => useSyncWorkbench());
    expect(workbench.centerOpen()).toBe(false);
    defaultSyncWorkbench().registerCenterPanel({ id: 'p', setOpen: () => undefined });
    workbench.toggleCenter();
    expect(workbench.centerOpen()).toBe(true);
  });

  it('六个授权快照夹具下 useSpaceAccess 读到的角色依次为管理员、合并者、编辑者、审核者、只读成员、自定义（AC#5）', () => {
    const roles = spaceAccessFixtures.map(fixture => {
      installSpaceAccessFixture(fixture.permissions);
      const role = TestBed.runInInjectionContext(() => useSpaceAccess()).role();
      resetSyncWorkbenches();
      return role;
    });
    expect(roles).toEqual(['admin', 'merger', 'editor', 'reviewer', 'viewer', 'custom']);
  });

  it('没有进入空间时 useSpaceAccess 读到未知授权：没有角色，任何权限为否', () => {
    const access = TestBed.runInInjectionContext(() => useSpaceAccess());
    expect(access.space()).toBeNull();
    expect(access.status()).toBe('unknown');
    expect(access.role()).toBeNull();
    expect(access.permissions()).toEqual([]);
    expect(access.can('edit')).toBe(false);
  });

  it('注入器销毁时取消在内核上的订阅，之后 Signal 不再变化', () => {
    const subscriptions = watchSubscriptions();
    const injector = createEnvironmentInjector([], TestBed.inject(EnvironmentInjector));
    const workbench = injector.runInContext(() => useSyncWorkbench());
    injector.runInContext(() => useSpaceAccess());
    expect(subscriptions.subscribed()).toBe(2);
    injector.destroy();
    expect(subscriptions.unsubscribed()).toBe(2);
    defaultSyncWorkbench().registerCenterPanel({ id: 'p', setOpen: () => undefined });
    defaultSyncWorkbench().state.toggleCenter();
    expect(workbench.centerOpen()).toBe(false);
  });

  it('不在注入上下文里调用时报错，不留下订阅', () => {
    const subscriptions = watchSubscriptions();
    expect(() => useSyncWorkbench()).toThrow();
    expect(() => useSpaceAccess()).toThrow();
    expect(subscriptions.subscribed()).toBe(0);
  });
});
