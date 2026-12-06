import type { I18n } from '@aiao/rxdb-i18n';
import { I18N } from '@aiao/rxdb-i18n-vue';
import { shellLocation } from '@rxdb-admin-template/collaboration/auth';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import AppLayout from './app-layout.vue';
import { createWorkbenchI18n } from './i18n/workbench-i18n';

const mocks = vi.hoisted(() => ({
  session: {
    user: { id: 'u1' } as { id: string } | null,
    addEventListener: vi.fn<(type: string, listener: () => void) => void>(),
    removeEventListener: vi.fn<(type: string, listener: () => void) => void>()
  }
}));

/** 外壳布局的替身：把收到的菜单与传入的插槽写到元素上，页面出口原样渲染。 */
vi.mock('@aiao/rxdb-admin-vue', async () => {
  const { defineComponent: define, h: render } = await import('vue');
  const AdminLayout = define({
    props: ['menu', 'url', 'navigating'],
    setup:
      (props, { slots }) =>
      () =>
        render(
          'div',
          {
            'data-testid': 'admin-layout',
            'data-menu-groups': props['menu'].map((group: { id: string }) => group.id).join(','),
            'data-menu-routes': props['menu']
              .flatMap((group: { children?: { route?: string }[] }) => group.children ?? [])
              .map((item: { route?: string }) => item.route)
              .join(','),
            'data-slots': Object.keys(slots).sort().join(','),
            'data-url': props['url']
          },
          [slots['header-end']?.(), slots['default']?.()]
        )
  });
  return { AdminLayout };
});
vi.mock('@rxdb-admin-template/collaboration/auth', async importOriginal => ({
  ...(await importOriginal<typeof import('@rxdb-admin-template/collaboration/auth')>()),
  authSession: () => mocks.session
}));
vi.mock('./router', async () => ({ navigating: (await import('vue')).ref(false) }));
vi.mock('./shell/auth-gate', () => ({ loginUrl: (target: string) => `/login?redirect=${encodeURIComponent(target)}` }));
vi.mock('./shell/workbench-shell', () => ({
  workbenchShell: { tabs: { value: { tabs: [] }, close: vi.fn(), togglePin: vi.fn() } }
}));
vi.mock('./shell/account-menu.vue', async () => ({
  default: (await import('vue')).defineComponent({ render: () => null })
}));
vi.mock('./shell/sync-slot.vue', async () => {
  const { defineComponent: define, h: render } = await import('vue');
  return {
    default: define({
      props: { part: { type: String, default: 'header' } },
      render: (self: { part: string }) => render('span', { 'data-testid': 'sync-slot', 'data-part': self.part })
    })
  };
});

describe('外壳布局：工作台（ADMIN-US-237；本机工作台库已下线，ADMIN-US-267）', () => {
  let app: App | undefined;
  let container: HTMLElement;
  let router: Router;
  let runtime: I18n;

  /** 在给定地址挂载外壳布局；任意地址都落到空的路由上，布局只看地址。 */
  async function mountAt(address: string): Promise<void> {
    container = document.body.appendChild(document.createElement('div'));
    router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/:all(.*)*', component: { render: () => null } }]
    });
    await router.push(address);
    app = createApp(AppLayout);
    app.provide(I18N, runtime);
    app.use(router);
    app.mount(container);
    await nextTick();
  }

  const layout = (): HTMLElement | null => container.querySelector('[data-testid="admin-layout"]');
  const groups = (): string[] => (layout()?.dataset['menuGroups'] ?? '').split(',');
  const routes = (): string[] => (layout()?.dataset['menuRoutes'] ?? '').split(',');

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
    runtime = createWorkbenchI18n();
    mocks.session.user = { id: 'u1' };
    mocks.session.addEventListener.mockReset();
    mocks.session.removeEventListener.mockReset();
  });

  afterEach(() => {
    app?.unmount();
    app = undefined;
    container.remove();
    runtime.destroy();
    shellLocation.set({ kind: 'local' });
  });

  it('交给外壳页签栏的地址不含片段：邀请链接的片段里是明文令牌，页签栏会把地址存进本机存储（ADMIN-US-245）', async () => {
    await mountAt('/changes?view=x#join=%7B%22token%22%3A%22secret-token%22%7D');
    expect(layout()?.dataset['url']).toBe('/changes?view=x');
    expect(container.innerHTML).not.toContain('secret-token');
  });

  describe('侧栏', () => {
    it('侧栏是工作台的菜单，链接在站点根下；设置组按位置信号里的授权出现', async () => {
      await mountAt('/entities/assets/Asset');
      // 顶层的「我的修改」（ADMIN-US-231）在「数据」组之后
      expect(groups()).toEqual([
        'space-data',
        'space-dashboard',
        'space-search',
        'space-my-changes',
        'space-collaboration'
      ]);
      expect(routes().every(route => !route.startsWith('/local'))).toBe(true);
      expect(routes()).toContain('/changes');

      enterWorkbench(['read', 'edit', 'manage']);
      await nextTick();
      expect(groups()).toEqual([
        'space-data',
        'space-dashboard',
        'space-search',
        'space-my-changes',
        'space-collaboration',
        'space-settings'
      ]);
      expect(routes()).toContain('/members');

      enterWorkbench(['read']);
      await nextTick();
      expect(groups()).toEqual([
        'space-data',
        'space-dashboard',
        'space-search',
        'space-my-changes',
        'space-collaboration'
      ]);
    });

    it('同步组、分支芯片与状态标识都在：外壳里没有不挂同步组的本机数据页面', async () => {
      await mountAt('/entities/assets/Asset');
      expect(container.querySelector('[data-testid="sync-slot"][data-part="header"]')).not.toBeNull();
      expect(layout()?.dataset['slots']).toContain('status-bar-start');
      expect(layout()?.dataset['slots']).toContain('status-bar-end');
    });

    it('顶栏只留全局入口：没有位置标识的插槽', async () => {
      await mountAt('/entities/assets/Asset');
      expect(layout()?.dataset['slots']).not.toContain('header-start');
      expect(layout()?.dataset['slots']).toContain('header-end');
    });
  });

  describe('换号跟随（ADMIN-US-222 AC#4）：与本页持有的账号比对，不读本机库的身份', () => {
    /** 会话派发身份事件：调用布局登记的监听。 */
    const emitIdentity = (): void => {
      for (const [type, listener] of mocks.session.addEventListener.mock.calls) if (type === 'identity') listener();
    };

    it('退出账号：带着当前地址回到登录页；换成别的账号：整页重新载入；卸载时停止跟随', async () => {
      const reload = vi.spyOn(window.location, 'reload').mockImplementation(() => undefined);
      try {
        await mountAt('/changes');
        mocks.session.user = { id: 'u2' };
        emitIdentity();
        expect(reload).toHaveBeenCalledTimes(1);

        mocks.session.user = null;
        emitIdentity();
        await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/login'));

        app?.unmount();
        app = undefined;
        expect(mocks.session.removeEventListener).toHaveBeenCalledWith('identity', expect.any(Function));
      } finally {
        reload.mockRestore();
      }
    });
  });
});
