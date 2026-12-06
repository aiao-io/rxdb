import type { I18n } from '@aiao/rxdb-i18n';
import { I18N } from '@aiao/rxdb-i18n-vue';
import { shellLocation } from '@rxdb-admin-template/collaboration/auth';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import AppLayout from './app-layout.vue';
import { ENTITIES } from './entities/workbench-entities';
import { createWorkbenchI18n } from './i18n/workbench-i18n';

const mocks = vi.hoisted(() => ({
  database: {
    config: { entities: [] as unknown[], sync: { local: { adapter: 'sqlite-wasm' } }, identity: { subject: 'u1' } },
    connect: vi.fn<(adapter: string) => Promise<void>>()
  },
  session: { user: { id: 'u1' }, addEventListener: vi.fn(), removeEventListener: vi.fn() },
  prepareOfflineShell: vi.fn<() => Promise<void>>(),
  registerSource: vi.fn(),
  unregisterSource: vi.fn<() => void>()
}));

vi.mock('@aiao/rxdb-vue', () => ({ useRxDB: () => mocks.database }));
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
vi.mock('@rxdb-admin-template/collaboration/offline-shell', () => ({
  prepareOfflineShell: mocks.prepareOfflineShell
}));
vi.mock('./router', async () => ({ navigating: (await import('vue')).ref(false) }));
vi.mock('./shell/auth-gate', () => ({ loginUrl: (target: string) => `/login?redirect=${encodeURIComponent(target)}` }));
vi.mock('./shell/record-search', () => ({ createRecordSearchSource: () => ({ id: 'records' }) }));
vi.mock('./shell/workbench-shell', () => ({
  workbenchShell: {
    palette: { registerSource: mocks.registerSource },
    tabs: { value: { tabs: [] }, close: vi.fn(), togglePin: vi.fn() }
  }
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
vi.mock('./shell/entity-count.vue', async () => ({
  default: (await import('vue')).defineComponent({ render: () => null })
}));

describe('外壳布局：工作台与本机数据子树（ADMIN-US-237）', () => {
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

  /** 导航并等布局随之更新（监听与副作用都已执行）。 */
  async function goto(address: string): Promise<void> {
    await router.push(address);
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
    mocks.database.config.entities = [...ENTITIES];
    mocks.database.connect.mockReset().mockResolvedValue(undefined);
    mocks.prepareOfflineShell.mockReset().mockResolvedValue(undefined);
    mocks.registerSource.mockReset().mockReturnValue(mocks.unregisterSource);
    mocks.unregisterSource.mockReset();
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
    it('本机数据子树里是本机数据的菜单，链接都在 /local 下', async () => {
      await mountAt('/local/dashboard');
      expect(groups()).toEqual(['overview', 'entities', 'data']);
      expect(routes().every(route => route.startsWith('/local/'))).toBe(true);
    });

    it('其余地址是工作台的菜单，链接在站点根下；设置组按位置信号里的授权出现', async () => {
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

    it('在工作台与本机数据之间往返，侧栏跟着换', async () => {
      await mountAt('/changes');
      expect(groups()).toContain('space-data');
      await goto('/local');
      expect(groups()).toEqual(['overview', 'entities', 'data']);
      await goto('/history');
      expect(groups()).toContain('space-data');
    });

    it('同步组只在工作台的页面上：本机数据子树里不挂，往返时跟着换（AC#3、AC#12）', async () => {
      // 通知铃铛（ADMIN-US-265）也挂在同步槽位里（part="bell"），它自己按位置信号挂卸，这里只看同步组
      const slot = () => container.querySelector('[data-testid="sync-slot"][data-part="header"]');
      await mountAt('/entities/assets/Asset');
      expect(slot()).not.toBeNull();
      await goto('/local/search');
      expect(slot()).toBeNull();
      await goto('/changes');
      expect(slot()).not.toBeNull();
    });

    it('顶栏只留全局入口：没有位置标识的插槽', async () => {
      await mountAt('/entities/assets/Asset');
      expect(layout()?.dataset['slots']).not.toContain('header-start');
      expect(layout()?.dataset['slots']).toContain('header-end');
    });
  });

  describe('命令面板的记录搜索来源', () => {
    it('只在本机数据子树里登记，离开时撤销（查的是本机库；工作台的搜索归 ADMIN-US-247）', async () => {
      await mountAt('/entities/assets/Asset');
      expect(mocks.registerSource).not.toHaveBeenCalled();

      await goto('/local/search');
      expect(mocks.registerSource).toHaveBeenCalledExactlyOnceWith({ id: 'records' });
      expect(mocks.unregisterSource).not.toHaveBeenCalled();

      await goto('/changes');
      expect(mocks.unregisterSource).toHaveBeenCalledTimes(1);
    });

    it('直接在本机数据子树里打开时挂载即登记，卸载时撤销', async () => {
      await mountAt('/local');
      expect(mocks.registerSource).toHaveBeenCalledTimes(1);

      app?.unmount();
      app = undefined;
      expect(mocks.unregisterSource).toHaveBeenCalledTimes(1);
    });
  });

  describe('离线外壳的准备', () => {
    /** 等连接与准备的微任务都执行完。 */
    const flush = async (): Promise<void> => {
      await Promise.resolve();
      await Promise.resolve();
      await nextTick();
    };

    it('工作台路由里不连本机库、不准备（由协作界面在工作台库打开之后准备）', async () => {
      await mountAt('/entities/assets/Asset');
      await flush();
      expect(mocks.database.connect).not.toHaveBeenCalled();
      expect(mocks.prepareOfflineShell).not.toHaveBeenCalled();
    });

    it('本机数据子树里：本机库连上之后交给离线外壳缓存已加载的资源', async () => {
      await mountAt('/local/dashboard');
      await flush();
      expect(mocks.database.connect).toHaveBeenCalledExactlyOnceWith('sqlite-wasm');
      expect(mocks.prepareOfflineShell).toHaveBeenCalledTimes(1);
    });

    it('本机数据首页与备份页不连库、不准备：恢复只支持未连接的空库，外壳不能抢先连上', async () => {
      await mountAt('/local');
      await flush();
      expect(mocks.database.connect).not.toHaveBeenCalled();
      await goto('/local/backup');
      await flush();
      expect(mocks.database.connect).not.toHaveBeenCalled();
      expect(mocks.prepareOfflineShell).not.toHaveBeenCalled();

      // 进入需要库的页面时才连并准备
      await goto('/local/entities/assets/Asset');
      await flush();
      expect(mocks.database.connect).toHaveBeenCalledExactlyOnceWith('sqlite-wasm');
      expect(mocks.prepareOfflineShell).toHaveBeenCalledTimes(1);
    });

    it('从工作台进入本机数据子树时才连库并准备', async () => {
      await mountAt('/changes');
      await goto('/local/entities/assets/Asset');
      await flush();
      expect(mocks.database.connect).toHaveBeenCalledExactlyOnceWith('sqlite-wasm');
      expect(mocks.prepareOfflineShell).toHaveBeenCalledTimes(1);

      // 在子树里换页不重复准备
      await goto('/local/search');
      await flush();
      expect(mocks.prepareOfflineShell).toHaveBeenCalledTimes(1);
    });

    it('准备失败只记日志，不影响页面', async () => {
      const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      try {
        mocks.prepareOfflineShell.mockRejectedValue(new Error('缓存不可用'));
        await mountAt('/local/dashboard');
        await flush();
        expect(log).toHaveBeenCalledWith('离线外壳准备失败', expect.any(Error));
        expect(layout()).not.toBeNull();
      } finally {
        log.mockRestore();
      }
    });
  });
});
