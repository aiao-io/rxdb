import { provideAdminShell } from '@aiao/rxdb-admin-angular';
import { createTestShell } from '@aiao/rxdb-admin/testing';
import type { I18n } from '@aiao/rxdb-i18n';
import { provideI18n } from '@aiao/rxdb-i18n-angular';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter, Router, type Route } from '@angular/router';
import { shellLocation } from '@rxdb-admin-template/collaboration/auth';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { createWorkbenchI18n } from './i18n/workbench-i18n';

const mocks = vi.hoisted(() => {
  let layoutListener: ((value: { showSidebar: boolean }) => void) | undefined;
  return {
    session: {
      user: { id: 'u1' } as { id: string } | null,
      addEventListener: vi.fn<(type: string, listener: () => void) => void>(),
      removeEventListener: vi.fn<(type: string, listener: () => void) => void>()
    },
    ui: { setPreferencesOpen: vi.fn<(open: boolean) => void>() },
    mountSlot: vi.fn<(...args: unknown[]) => () => void>(() => () => undefined),
    /** 侧栏显隐存储（工作台外壳布局的子集）：测试里直接改 `showSidebar` 并通知订阅方。 */
    layout: {
      value: { showSidebar: true },
      subscribe(listener: (value: { showSidebar: boolean }) => void): () => void {
        layoutListener = listener;
        return () => undefined;
      },
      setShowSidebar(showSidebar: boolean): void {
        this.value = { showSidebar };
        layoutListener?.({ showSidebar });
      }
    },
    i18n: {
      changes$: { subscribe: vi.fn<() => () => void>(() => () => undefined) },
      t: vi.fn<(key: string) => string>(key => key)
    }
  };
});

/** 工作台外壳的替身：只留根组件用到的成员；账号菜单、同步槽位与徽标的挂载函数在协作包的替身里替换。 */
vi.mock('./shell/workbench-shell', () => ({
  workbenchShell: {
    tabs: { value: { tabs: [] }, close: vi.fn(), togglePin: vi.fn() },
    ui: mocks.ui,
    layout: mocks.layout,
    navigate: vi.fn<(url: string) => void>(),
    i18n: mocks.i18n,
    isMobile: { value: false, subscribe: () => () => undefined }
  },
  bindWorkbenchNavigator: vi.fn()
}));

vi.mock('./shell/auth-gate', () => ({ loginUrl: (target: string) => `/login?redirect=${encodeURIComponent(target)}` }));

vi.mock('@rxdb-admin-template/collaboration/auth', async importOriginal => ({
  ...(await importOriginal<typeof import('@rxdb-admin-template/collaboration/auth')>()),
  authSession: () => mocks.session,
  mountAccount: mocks.mountSlot,
  mountSyncSlot: mocks.mountSlot,
  mountBranchSlot: mocks.mountSlot,
  mountStatusSlot: mocks.mountSlot,
  mountNotificationsSlot: mocks.mountSlot,
  mountPushableBadge: mocks.mountSlot
}));

/** 路由出口的替身页面：只证明导航结束后出口回到了内容。 */
@Component({ selector: 'app-dummy-page', template: '<b data-testid="dummy-page">页面</b>' })
class DummyPage {}

describe('外壳布局：工作台（ADMIN-US-237；本机工作台库已下线，ADMIN-US-267）', () => {
  let fixture: ComponentFixture<App>;
  let router: Router;
  let runtime: I18n;
  let resolveLoad: (() => void) | undefined;

  const settle = async (): Promise<void> => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  /**
   * 轮询直到断言通过：路由提交与 outlet 重建可能跨几轮变更检测。
   * 不用 `whenStable`：挂起的路由懒加载会把应用标记为不稳定，`whenStable` 会一直等到加载完成。
   */
  const tickUntil = async (assertion: () => void): Promise<void> => {
    const start = Date.now();
    for (;;) {
      fixture.detectChanges();
      await new Promise(resolve => setTimeout(resolve, 10));
      try {
        assertion();
        return;
      } catch (error) {
        if (Date.now() - start > 5000) throw error;
      }
    }
  };

  const byTestId = (id: string): HTMLElement | null => document.querySelector(`[data-testid="${id}"]`);
  const allByTestId = (id: string): HTMLElement[] => [...document.querySelectorAll(`[data-testid="${id}"]`)];
  const menu = (): HTMLElement => byTestId('admin-menu') as HTMLElement;

  /** 把位置信号设为工作台，授权用给定的权限。 */
  function enterWorkbench(permissions: readonly string[]): void {
    shellLocation.set({
      kind: 'space',
      teamId: 'team',
      appId: 'assets',
      name: '工作台',
      role: 'admin',
      permissions,
      loading: false
    });
  }

  beforeEach(() => {
    const gate = new Promise<void>(resolve => {
      resolveLoad = resolve;
    });
    runtime = createWorkbenchI18n(undefined, 'zh-Hans');
    mocks.session.user = { id: 'u1' };
    mocks.session.addEventListener.mockReset();
    mocks.session.removeEventListener.mockReset();
    mocks.ui.setPreferencesOpen.mockReset();
    mocks.mountSlot.mockClear();
    mocks.layout.setShowSidebar(true);
    TestBed.configureTestingModule({
      providers: [
        provideAdminShell(createTestShell({ brand: { title: '工作台' } }).shell),
        provideI18n(runtime),
        provideRouter([
          { path: 'slow', loadComponent: () => gate.then(() => DummyPage) },
          { path: '**', component: DummyPage }
        ] satisfies Route[]),
        provideZonelessChangeDetection()
      ]
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    runtime.destroy();
    shellLocation.set({ kind: 'local' });
  });

  async function mountApp(): Promise<void> {
    fixture = TestBed.createComponent(App);
    router = TestBed.inject(Router);
    await router.initialNavigation();
    await settle();
  }

  describe('侧栏设置子菜单', () => {
    it('设置按钮把侧栏切到设置组子项，返回按钮回主菜单；space-settings 与 space-search 不进主菜单', async () => {
      enterWorkbench(['read', 'edit', 'manage']);
      await mountApp();
      // 完整菜单里有搜索与设置，侧栏把它们过滤掉
      expect(menu().querySelector('[data-testid="space-my-changes"]')).not.toBeNull();
      expect(menu().querySelector('[data-testid="space-search"]')).toBeNull();
      expect(menu().textContent).toContain('我的修改');
      expect(menu().textContent).not.toContain('设置');
      expect(menu().textContent).not.toContain('搜索');

      byTestId('workbench-settings')?.click();
      await settle();
      // 侧栏只剩设置组子项，顶部是返回按钮，设置按钮换成偏好按钮
      expect(menu().querySelector('[data-testid="space-members"]')).not.toBeNull();
      expect(menu().querySelector('[data-testid="space-my-changes"]')).toBeNull();
      expect(byTestId('workbench-settings')).toBeNull();
      expect(byTestId('workbench-preferences')).not.toBeNull();
      expect(byTestId('workbench-settings-back')).not.toBeNull();

      byTestId('workbench-settings-back')?.click();
      await settle();
      expect(menu().querySelector('[data-testid="space-my-changes"]')).not.toBeNull();
      expect(menu().querySelector('[data-testid="space-members"]')).toBeNull();
      expect(byTestId('workbench-settings-back')).toBeNull();
      expect(byTestId('workbench-settings')).not.toBeNull();
    });

    it('偏好按钮移出顶栏部件区（hiddenHeaderWidgets），点击打开偏好抽屉', async () => {
      enterWorkbench(['read', 'edit', 'manage']);
      await mountApp();
      expect(byTestId('admin-widget-preferences')).toBeNull();
      expect(byTestId('admin-widget-search')).not.toBeNull();
      byTestId('workbench-settings')?.click();
      await settle();
      byTestId('workbench-preferences')?.click();
      expect(mocks.ui.setPreferencesOpen).toHaveBeenCalledWith(true);
    });

    it('侧栏收起时，返回 / 设置按钮与账号菜单移到顶栏', async () => {
      enterWorkbench(['read', 'edit', 'manage']);
      await mountApp();
      expect(allByTestId('workbench-settings')).toHaveLength(1);
      expect(document.querySelectorAll('app-account-menu')).toHaveLength(1);
      expect(document.querySelector('app-account-menu span.workbench-account-trigger')).not.toBeNull();

      mocks.layout.setShowSidebar(false);
      await settle();
      expect(allByTestId('workbench-settings')).toHaveLength(2);
      expect(document.querySelectorAll('app-account-menu')).toHaveLength(2);
      expect(document.querySelectorAll('app-account-menu span.workbench-account-trigger')).toHaveLength(1);

      byTestId('workbench-settings')?.click();
      await settle();
      expect(allByTestId('workbench-settings-back')).toHaveLength(2);
    });
  });

  describe('加载兜底', () => {
    it('路由懒加载期间渲染与 React 相同的加载占位，结束后回到路由出口', async () => {
      enterWorkbench(['read']);
      await mountApp();
      expect(byTestId('loading-fallback')).toBeNull();

      const navigation = router.navigateByUrl('/slow');
      await tickUntil(() => expect(byTestId('loading-fallback')).not.toBeNull());
      const fallback = byTestId('loading-fallback');
      expect(fallback?.getAttribute('aria-label')).toBe('加载中');
      expect([...(fallback?.classList ?? [])]).toEqual(['flex', 'h-full', 'items-center', 'justify-center']);
      expect(fallback?.querySelector('span.loading.loading-spinner.loading-lg')).not.toBeNull();

      resolveLoad?.();
      await navigation;
      await tickUntil(() => {
        expect(byTestId('loading-fallback')).toBeNull();
        expect(byTestId('dummy-page')).not.toBeNull();
      });
    });
  });

  describe('登录页分支（ADMIN-US-222：外壳之外单独渲染）', () => {
    afterEach(() => {
      window.history.replaceState({}, '', '/');
      TestBed.resetTestingModule();
    });

    it('地址是登录页时首帧就是登录分支：不先渲染外壳再切分支', async () => {
      // 路由在 configureTestingModule 时解析浏览器地址：先把地址换到登录页再建 router（外层 beforeEach 建的那个拿的是 /）
      window.history.replaceState({}, '', '/login?redirect=%2F');
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideAdminShell(createTestShell({ brand: { title: '工作台' } }).shell),
          provideI18n(runtime),
          provideRouter([{ path: '**', component: DummyPage }] satisfies Route[]),
          provideZonelessChangeDetection()
        ]
      });
      fixture = TestBed.createComponent(App);
      router = TestBed.inject(Router);
      console.log('PROBE url after createComponent:', window.location.href, '| shell?', !!document.querySelector('rxdb-admin-layout'));
      // 旧实现 url 信号初值取 Router.url（初始导航完成前是 /），首帧渲染外壳、路由在壳内出口激活登录页，
      // NavigationEnd 之后再销毁外壳切到登录分支——登录页随壳一起销毁，其退订钩子裸引用崩溃，两个分支都空
      fixture.detectChanges();
      console.log('PROBE url after first CD:', window.location.href, '| shell?', !!document.querySelector('rxdb-admin-layout'));
      expect(document.querySelector('rxdb-admin-layout')).toBeNull();
      await router.initialNavigation();
      fixture.detectChanges();
      await fixture.whenStable();
      expect(document.querySelector('rxdb-admin-layout')).toBeNull();
      expect(byTestId('dummy-page')).not.toBeNull();
    });
  });
});
