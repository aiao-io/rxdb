import { RxDB, SyncType } from '@aiao/rxdb';
import { PaletteController } from '@aiao/rxdb-admin';
import type { I18n } from '@aiao/rxdb-i18n';
import { rxDBPluginSearch } from '@aiao/rxdb-plugin-search';
import { useRxDB } from '@aiao/rxdb-vue';
import {
  spaceAccessOf,
  type CollaborationOptions,
  type mountCollaboration,
  type TeamDatabaseFactory
} from '@rxdb-admin-template/collaboration';
import { collaborationEnglish } from '@rxdb-admin-template/collaboration/messages';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, defineComponent, h, nextTick, ref, Suspense, type App } from 'vue';
import { createMemoryHistory, createRouter, RouterView, type Router } from 'vue-router';
import { collaborationLabels } from '../entities/collaboration-labels';
import { WORKBENCH_SCHEMA_VERSION } from '../entities/workbench-entities';
import { createWorkbenchI18n } from '../i18n/workbench-i18n';
import SpacePage from './space-page.vue';

const mocks = vi.hoisted(() => ({
  /** 同步工作台内核的替身：空间库、能否编辑、分支与有没有打开着的分支，随用例调整。 */
  workbench: {
    spaceDatabase: undefined as unknown,
    branchOpen: false,
    canEdit: false,
    /** 内核快照里命令面板读的部分：当前分支（数据记录来源随它重新登记，ADMIN-US-247） */
    state: { branch: null as { id: string } | null },
    listeners: new Set<() => void>()
  },
  /** 授权快照的替身（ADMIN-US-242：写数据与路由的门都查功能权限表），载入模块之后装上。 */
  access: undefined as unknown as (canEdit: boolean) => unknown,
  shell: {
    i18n: undefined as unknown as I18n,
    palette: { registerSource: vi.fn<(source: { id: string; search?: unknown }) => () => void>() }
  },
  dispose: vi.fn<() => void>(),
  mount: vi.fn<typeof mountCollaboration>(),
  createTeamDatabase: vi.fn<TeamDatabaseFactory>()
}));

vi.mock('@rxdb-admin-template/collaboration', async importOriginal => {
  const original = await importOriginal<typeof import('@rxdb-admin-template/collaboration')>();
  return {
    ...original,
    mountCollaboration: mocks.mount,
    // 同步工作台内核的替身：还没打开工作台库；订阅者交出来由用例通知
    defaultSyncWorkbench: () => ({
      get spaceDatabase() {
        return mocks.workbench.spaceDatabase;
      },
      get branchOpen() {
        return mocks.workbench.branchOpen;
      },
      get access() {
        return mocks.access(mocks.workbench.canEdit);
      },
      get state() {
        return mocks.workbench.state;
      },
      subscribe: (listener: () => void) => {
        mocks.workbench.listeners.add(listener);
        return () => mocks.workbench.listeners.delete(listener);
      }
    })
  };
});
// 同内核：授权没变时交出同一个快照（保持稳定的对象引用）
const accessSnapshots = new Map<boolean, unknown>();
mocks.access = canEdit => {
  if (!accessSnapshots.has(canEdit))
    accessSnapshots.set(
      canEdit,
      spaceAccessOf(null, { status: 'known', permissions: canEdit ? ['read', 'edit'] : ['read'] })
    );
  return accessSnapshots.get(canEdit);
};
// 实体页出口（space-database）渲染时用：只翻译出口自己的提示
vi.mock('@aiao/rxdb-i18n-vue', () => ({ useI18n: () => ({ t: (key: string) => key }) }));
vi.mock('../rxdb/team-database', () => ({ createTeamDatabase: mocks.createTeamDatabase }));
vi.mock('../shell/workbench-shell', () => ({ workbenchShell: mocks.shell }));
// 预取只 import()、不渲染：实体壳与列表页换成空模块，单测不拉进实体页的依赖
vi.mock('./entity-shell.vue', () => ({ default: {} }));
vi.mock('./entity-list-page.vue', () => ({ default: {} }));

/** 取最近一次挂载收到的宿主元素与接线选项。 */
function lastMount(): { host: HTMLElement; options: CollaborationOptions } {
  const call = mocks.mount.mock.lastCall;
  if (!call) throw new Error('协作界面尚未挂载');
  const [host, options] = call;
  if (!options) throw new Error('协作界面挂载时没有收到选项');
  return { host, options };
}

const PLACEHOLDER = /\{(v\d+)\}/g;

/** 词条中的 {vN} 占位符名，按出现顺序。 */
function placeholdersOf(text: string): string[] {
  return [...text.matchAll(PLACEHOLDER)].map(match => match[1] ?? '');
}

/** 除 {vN} 占位符外不含 ICU 特殊字符，消息格式化器会原样输出其余文字。 */
function isLiteral(text: string): boolean {
  return !/['<>{}]/.test(text.replace(PLACEHOLDER, ''));
}

/** 取一条不含占位符的固定文案词条，用它观察语言切换。 */
function plainEntry(): { key: string; english: string } {
  const entry = Object.entries(collaborationEnglish).find(
    ([key, english]) =>
      isLiteral(key) && isLiteral(english) && placeholdersOf(key).length === 0 && placeholdersOf(english).length === 0
  );
  if (!entry) throw new Error('协作词条中没有可直接格式化的固定文案');
  return { key: entry[0], english: entry[1] };
}

/** 取一条带占位符的词条，并为其声明的每个占位符准备取值。 */
function placeholderEntry(): { key: string; english: string; values: Record<string, string> } {
  const entry = Object.entries(collaborationEnglish).find(([key, english]) => {
    const names = placeholdersOf(key);
    return (
      names.length > 0 &&
      isLiteral(key) &&
      isLiteral(english) &&
      names.every(name => placeholdersOf(english).includes(name))
    );
  });
  if (!entry) throw new Error('协作词条中没有可直接格式化的占位符文案');
  const names = placeholdersOf(entry[0]);
  return {
    key: entry[0],
    english: entry[1],
    values: Object.fromEntries(names.map((name, index) => [name, `#${index}`]))
  };
}

/** 按取值替换文案里的占位符，得到期望输出。 */
function fill(text: string, values: Record<string, string>): string {
  return text.replace(PLACEHOLDER, (_match, name: string) => values[name] ?? `{${name}}`);
}

describe('工作台布局接线（ADMIN-US-237）', () => {
  let container: HTMLElement;
  let app: App | undefined;
  let router: Router;

  /** 任意地址都落到空的路由上：工作台布局自己按地址挂协作界面。 */
  function memoryRouter(): Router {
    return createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/:all(.*)*', component: { render: () => null } }]
    });
  }

  /** 把页面挂到文档里，返回应用实例供用例卸载。 */
  function mountPage(): App {
    router ??= memoryRouter();
    app = createApp(SpacePage);
    app.use(router);
    app.mount(container);
    return app;
  }

  /** 卸载当前页面，避免收尾时重复卸载。 */
  function unmountPage(): void {
    app?.unmount();
    app = undefined;
  }

  beforeEach(() => {
    router = memoryRouter();
    container = document.createElement('div');
    document.body.append(container);
    mocks.workbench.spaceDatabase = undefined;
    mocks.workbench.branchOpen = false;
    mocks.workbench.canEdit = false;
    mocks.workbench.state = { branch: null };
    mocks.workbench.listeners.clear();
    mocks.shell.i18n = createWorkbenchI18n();
    mocks.shell.palette.registerSource.mockReset();
    mocks.mount.mockReset().mockReturnValue(mocks.dispose);
    mocks.dispose.mockReset();
  });

  afterEach(() => {
    unmountPage();
    container.remove();
    mocks.shell.i18n.destroy();
  });

  it('挂载后把页面自己的宿主元素交给协作界面', () => {
    mountPage();
    expect(mocks.mount).toHaveBeenCalledTimes(1);
    const { host } = lastMount();
    expect(host.tagName).toBe('DIV');
    // 宿主在路由的门里（ADMIN-US-242）：门包住协作界面与实体页出口
    expect(host.parentElement?.parentElement).toBe(container.querySelector('[data-testid="space-access-gate"]'));
    expect(container.querySelector('[data-testid="space-page"]')?.contains(host)).toBe(true);
    expect(host.isConnected).toBe(true);
  });

  it('旧地址由路由表重定向，不喂给路由桥抢改地址（受邀链接不会落到实体页）', async () => {
    mountPage();
    await router.push('/collaboration#join=ticket');
    // 桥的抢改是异步 replace：轮询一小段，确认地址没有被换成第一段 /entities（旧实现 50ms 内变成 /entities）
    const start = Date.now();
    while (Date.now() - start < 500 && !router.currentRoute.value.fullPath.startsWith('/entities')) {
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    // 旧实现把重定向中途的 /collaboration 喂给桥：spaceRouteOf 认不出旧地址，兜底把地址换成第一段 /entities，
    // 实体壳再重定向到第一个实体——受邀人点「加入」后落在 /entities/assets/Asset 而不是概览（ADMIN-US-245）
    expect(router.currentRoute.value.fullPath).toBe('/collaboration#join=ticket');
  });

  it('翻译委托工作台运行时，语言切换后输出对应语言并原样传递占位参数', async () => {
    mountPage();
    const { translate } = lastMount().options;
    const plain = plainEntry();
    const withValues = placeholderEntry();
    if (!translate) throw new Error('缺少翻译接线');

    expect(translate(`collaboration.${plain.key}`, {})).toBe(plain.key);
    expect(translate(`collaboration.${withValues.key}`, withValues.values)).toBe(
      fill(withValues.key, withValues.values)
    );

    await mocks.shell.i18n.setLocale('en');
    expect(translate(`collaboration.${plain.key}`, {})).toBe(plain.english);
    expect(translate(`collaboration.${withValues.key}`, withValues.values)).toBe(
      fill(withValues.english, withValues.values)
    );
  });

  it('语言订阅在切换语言时通知监听器，退订后不再通知并释放运行时订阅', async () => {
    mountPage();
    const { subscribeLanguage } = lastMount().options;
    if (!subscribeLanguage) throw new Error('缺少语言订阅接线');
    const listener = vi.fn();
    const unsubscribe = subscribeLanguage(listener);
    expect(mocks.shell.i18n.changes$.observed).toBe(true);

    listener.mockClear();
    await mocks.shell.i18n.setLocale('en');
    expect(listener).toHaveBeenCalled();

    unsubscribe();
    listener.mockClear();
    await mocks.shell.i18n.setLocale('zh-Hans');
    expect(listener).not.toHaveBeenCalled();
    unmountPage();
    expect(mocks.shell.i18n.changes$.observed).toBe(false);
  });

  it('D-28：不再把本机数据的读取交给协作界面（「从本机数据导入」已移除）', () => {
    mountPage();
    expect(lastMount().options).not.toHaveProperty('importAnonymous');
  });

  it('把应用的实体与字段标签交给协作界面', () => {
    mountPage();
    expect(lastMount().options.labels).toBe(collaborationLabels);
  });

  it('把本端的团队库工厂交给协作界面', () => {
    mountPage();
    expect(lastMount().options.createTeamDatabase).toBe(mocks.createTeamDatabase);
  });
  it('把应用内置的数据模式编号交给协作界面（ADMIN-US-246 步骤二，三端同名用例）', () => {
    mountPage();
    expect(lastMount().options.schemaVersion).toBe(WORKBENCH_SCHEMA_VERSION);
  });

  it('把实体的可见范围交给协作界面：与侧栏同一口径（ADMIN-US-247）', () => {
    mountPage();
    expect(lastMount().options.entityVisibility).toEqual({
      namespaces: expect.arrayContaining(['assets']),
      access: expect.any(Object)
    });
  });

  it('命令面板的数据记录来源（ADMIN-US-247 AC#4、AC#5）：工作台副本装了搜索才登记；切换分支、权限或语言后重新登记；离开时注销', async () => {
    const unregister = vi.fn();
    mocks.shell.palette.registerSource.mockReset().mockReturnValue(unregister);
    const plain = new RxDB({
      dbName: 'space-page-spec-plain',
      entities: [],
      sync: { local: { adapter: 'sqlite-wasm' }, type: SyncType.None }
    });
    const searchable = new RxDB({
      dbName: 'space-page-spec-search',
      entities: [],
      sync: { local: { adapter: 'sqlite-wasm' }, type: SyncType.None }
    }).use(rxDBPluginSearch);
    try {
      mocks.workbench.spaceDatabase = plain;
      mountPage();
      expect(mocks.shell.palette.registerSource).not.toHaveBeenCalled();
      unmountPage();
      mocks.workbench.spaceDatabase = searchable;
      await router.push('/dashboard');
      mountPage();
      expect(mocks.shell.palette.registerSource).toHaveBeenCalledTimes(1);
      expect(mocks.shell.palette.registerSource.mock.lastCall?.[0]).toMatchObject({
        id: 'records',
        groupLabelKey: 'palette.group.records'
      });
      // 内核的其他变化（保存后 ↑N 变了）交出新的、内容相同的授权快照对象：不重新登记，面板里进行中的查询不被中止
      accessSnapshots.clear();
      mocks.workbench.listeners.forEach(listener => listener());
      expect(unregister).not.toHaveBeenCalled();
      expect(mocks.shell.palette.registerSource).toHaveBeenCalledTimes(1);
      mocks.workbench.state = { branch: { id: 'branch-b' } };
      mocks.workbench.listeners.forEach(listener => listener());
      expect(unregister).toHaveBeenCalledTimes(1);
      expect(mocks.shell.palette.registerSource).toHaveBeenCalledTimes(2);
      mocks.workbench.canEdit = true;
      mocks.workbench.listeners.forEach(listener => listener());
      await mocks.shell.i18n.setLocale('en');
      expect(unregister).toHaveBeenCalledTimes(3);
      expect(mocks.shell.palette.registerSource).toHaveBeenCalledTimes(4);
      mocks.workbench.spaceDatabase = undefined;
      mocks.workbench.listeners.forEach(listener => listener());
      expect(unregister).toHaveBeenCalledTimes(4);
      mocks.workbench.spaceDatabase = searchable;
      mocks.workbench.listeners.forEach(listener => listener());
      expect(mocks.shell.palette.registerSource).toHaveBeenCalledTimes(5);
      unmountPage();
      expect(unregister).toHaveBeenCalledTimes(5);
      expect(mocks.workbench.listeners.size).toBe(0);
      expect(mocks.shell.i18n.changes$.observed).toBe(false);
    } finally {
      mocks.workbench.spaceDatabase = undefined;
      mocks.workbench.state = { branch: null };
      await plain.destroy();
      await searchable.destroy();
    }
  });

  it('预取（ADMIN-US-239）也取账号菜单按需加载的工作台库模块：离线时「此设备上的数据」照样能移除副本（ADMIN-US-234 AC#6）；/local/… 旧地址的重定向写在路由表里，随入口加载，离线同样落到工作台（ADMIN-US-267 AC#3）', async () => {
    mountPage();
    const { prefetch } = lastMount().options;
    if (!prefetch) throw new Error('缺少预取接线');
    const modules = await prefetch();
    expect(modules).toContain(await import('./entity-shell.vue'));
    expect(modules).toContain(await import('./entity-list-page.vue'));
    expect(modules).toContain(await import('../rxdb/team-database'));
  });

  it('卸载时释放协作界面，且只释放一次', () => {
    mountPage();
    expect(mocks.dispose).not.toHaveBeenCalled();

    unmountPage();
    expect(mocks.dispose).toHaveBeenCalledTimes(1);
  });

  it('卸载后重新挂载会重新接线，前一次挂载的释放不会重复', () => {
    mountPage();
    const first = lastMount().host;
    unmountPage();
    expect(mocks.dispose).toHaveBeenCalledTimes(1);

    mountPage();
    expect(mocks.mount).toHaveBeenCalledTimes(2);
    expect(lastMount().host).not.toBe(first);
    expect(mocks.dispose).toHaveBeenCalledTimes(1);

    unmountPage();
    expect(mocks.dispose).toHaveBeenCalledTimes(2);
  });

  it('分区与变更请求来自站点根下的地址（工作台不进地址）；协作界面经路由桥导航后位置跟着变；段不在路由清单里或页面未交付时替换成第一段', async () => {
    await router.push('/changes/p1');
    mountPage();
    const { route } = lastMount().options;
    expect(route.current()).toEqual({ section: 'changes', changeId: 'p1', search: '' });
    const listener = vi.fn();
    route.subscribe(listener);
    route.navigate('/history');
    await vi.waitFor(() => expect(route.current().section).toBe('history'));
    expect(listener).toHaveBeenCalled();
    expect(route.current()).toEqual({ section: 'history', changeId: null, search: '' });
    route.navigate('/retired');
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/entities'));
    expect(route.current().section).toBe('entities');
    // 分支页已交付（ADMIN-US-253）：不再替换成第一段
    route.navigate('/branches');
    await vi.waitFor(() => expect(route.current().section).toBe('branches'));
    expect(router.currentRoute.value.path).toBe('/branches');
  });

  it('同一分区里只换了查询（历史页的位置写在查询里，ADMIN-US-258）也通知协作界面按新地址重绘；地址不变不再通知', async () => {
    await router.push('/history');
    mountPage();
    const { route } = lastMount().options;
    const listener = vi.fn();
    route.subscribe(listener);
    route.navigate('/history?branch=x');
    await vi.waitFor(() => expect(listener).toHaveBeenCalledTimes(1));
    expect(router.currentRoute.value.fullPath).toBe('/history?branch=x');
    expect(route.current()).toEqual({ section: 'history', changeId: null, search: '?branch=x' });
    await router.push('/history?branch=x#row');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('审计页的筛选写在查询里（ADMIN-US-259 AC#4）：直接打开带筛选的地址，位置带上查询；只换查询时位置里的查询跟着变并通知；去掉筛选后查询为空', async () => {
    await router.push('/audit?category=members&actor=u-yi');
    mountPage();
    const { route } = lastMount().options;
    expect(route.current()).toEqual({ section: 'audit', changeId: null, search: '?category=members&actor=u-yi' });
    const listener = vi.fn();
    route.subscribe(listener);
    route.navigate('/audit?category=branches');
    await vi.waitFor(() => expect(listener).toHaveBeenCalledTimes(1));
    expect(route.current().search).toBe('?category=branches');
    route.navigate('/audit');
    await vi.waitFor(() => expect(listener).toHaveBeenCalledTimes(2));
    expect(route.current()).toEqual({ section: 'audit', changeId: null, search: '' });
  });
});

/** 实体页出口里的探针：读出最近的 provideRxDB 交给它的库名。 */
const EntityProbe = defineComponent({
  setup: () => {
    const rxdb = useRxDB();
    return () => h('p', { 'data-testid': 'entity-probe' }, rxdb.config.dbName);
  }
});

describe('实体页出口的分区门控（ADMIN-US-238）：只有实体分区渲染出口', () => {
  let container: HTMLElement;
  let app: App | undefined;
  let router: Router;
  let database: RxDB;

  /** 实体页与变更请求两条路由：工作台布局经它判定出口是否渲染。 */
  function entityRouter(): Router {
    return createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/entities/assets/Asset', component: SpacePage, children: [{ path: '', component: EntityProbe }] },
        { path: '/changes', component: SpacePage }
      ]
    });
  }

  beforeEach(() => {
    router = entityRouter();
    container = document.createElement('div');
    document.body.append(container);
    database = new RxDB({
      dbName: 'space-page-spec-team',
      entities: [],
      sync: { local: { adapter: 'sqlite-wasm' }, type: SyncType.None }
    });
    mocks.workbench.spaceDatabase = database;
    mocks.workbench.branchOpen = false;
    mocks.workbench.canEdit = false;
    mocks.workbench.state = { branch: null };
    mocks.workbench.listeners.clear();
    mocks.shell.i18n = createWorkbenchI18n();
    mocks.shell.palette.registerSource.mockReset();
    mocks.mount.mockReset().mockReturnValue(mocks.dispose);
    mocks.dispose.mockReset();
  });

  afterEach(async () => {
    app?.unmount();
    app = undefined;
    container.remove();
    mocks.workbench.spaceDatabase = undefined;
    mocks.shell.i18n.destroy();
    await database.destroy();
  });

  it('实体分区渲染出口并提供工作台库；变更请求等其他分区不渲染出口', async () => {
    await router.push('/entities/assets/Asset');
    app = createApp(defineComponent(() => () => h(RouterView)));
    app.use(router);
    app.mount(container);
    await nextTick();
    expect(container.querySelector('[data-testid="entity-probe"]')?.textContent).toMatch(/^space-page-spec-team(@|$)/);

    app.unmount();
    app = undefined;
    await router.push('/changes');
    app = createApp(defineComponent(() => () => h(RouterView)));
    app.use(router);
    app.mount(container);
    await nextTick();
    expect(container.querySelector('[data-testid="entity-probe"]')).toBeNull();
  });
});

describe('外壳「刷新」重挂当前页（页签右键刷新）：键控宿主换键后路由出口重新挂空间页', () => {
  let container: HTMLElement;
  let app: App | undefined;
  let router: Router;
  let searchable: RxDB;

  beforeEach(() => {
    // 与生产同构：路由出口包在 Suspense 里（app-layout.vue），空间页是站点根下的异步父组件（orUnreachable 包装的动态导入，
    // 子段是 null-render 占位——空间页自己按地址挂协作界面），整个出口放在带键的宿主里——AdminLayout 的 admin-page 就是
    // `:key="ui.refreshKey"`，刷新即换键重挂
    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/',
          component: () => import('./space-page.vue'),
          children: [{ path: 'search', component: { render: () => null } }]
        }
      ]
    });
    container = document.createElement('div');
    document.body.append(container);
    // 重挂发生在工作台已打开之后：库与搜索引擎都在，记录来源会真实注册进命令面板。
    // 命令面板用真实的 PaletteController——与生产同一份「重复注册抛错」的语义（e2e 里刷新后正是这条错误打断重挂）
    searchable = new RxDB({
      dbName: 'space-page-spec-refresh',
      entities: [],
      sync: { local: { adapter: 'sqlite-wasm' }, type: SyncType.None }
    }).use(rxDBPluginSearch);
    mocks.workbench.spaceDatabase = searchable;
    mocks.workbench.branchOpen = false;
    mocks.workbench.canEdit = false;
    mocks.workbench.state = { branch: null };
    mocks.workbench.listeners.clear();
    mocks.shell.i18n = createWorkbenchI18n();
    mocks.shell.palette = new PaletteController({
      preferences: { value: { palette: { recents: 5, maxResults: 8, groupLimit: 8 } } },
      storage: { getItem: () => null, setItem: () => {} }
    });
    mocks.mount.mockReset().mockReturnValue(mocks.dispose);
    mocks.dispose.mockReset();
  });

  afterEach(async () => {
    app?.unmount();
    app = undefined;
    container.remove();
    mocks.workbench.spaceDatabase = undefined;
    mocks.shell.i18n.destroy();
    await searchable.destroy();
  });

  it('换键后空间页第二次挂协作界面，新宿主任然接在文档里（页面内容不消失）', async () => {
    await router.push('/search');
    const refreshKey = ref(0);
    app = createApp({
      setup: () => () =>
        h(
          'div',
          { key: refreshKey.value },
          h(Suspense, null, { default: () => h(RouterView) })
        )
    });
    app.use(router);
    app.mount(container);
    await vi.waitFor(() => expect(mocks.mount).toHaveBeenCalledTimes(1));
    expect(lastMount().host.isConnected).toBe(true);

    // AdminLayout 的「刷新」：refreshKey +1，键控宿主整个重挂。
    // 生产 e2e 在这一步抛「Palette source "records" is already registered」：旧页签的记录来源没注销，新页签的注册被打断
    refreshKey.value += 1;
    await vi.waitFor(() => expect(mocks.mount).toHaveBeenCalledTimes(2));
    expect(lastMount().host.isConnected).toBe(true);
    expect(mocks.dispose).toHaveBeenCalledTimes(1);
  });

  it('重挂顺序探针：旧页面先卸载（dispose 先跑）再注册新页面的记录来源', async () => {
    await router.push('/search');
    // 记录面板每次注册与注销的先后：看旧页面的注销为什么没有把 records 从面板里移除
    const log: string[] = [];
    const real = new PaletteController({
      preferences: { value: { palette: { recents: 5, maxResults: 8, groupLimit: 8 } } },
      storage: { getItem: () => null, setItem: () => {} }
    });
    mocks.shell.palette = {
      registerSource: source => {
        log.push(`register ${source.id} #${log.length}`);
        const unregister = real.registerSource(source);
        return () => {
          log.push(`unregister #${log.length}`);
          unregister();
        };
      }
    };
    const refreshKey = ref(0);
    app = createApp({
      setup: () => () =>
        h(
          'div',
          { key: refreshKey.value },
          h(Suspense, null, { default: () => h(RouterView) })
        )
    });
    app.use(router);
    app.mount(container);
    await vi.waitFor(() => expect(mocks.mount).toHaveBeenCalledTimes(1));
    try {
      refreshKey.value += 1;
      await nextTick();
    } catch {
      // 预期：重挂注册被打断
    }
    console.log('探针序列：', log.join(' → '));
    console.log('探针：换键后 dispose 调用次数 =', mocks.dispose.mock.calls.length);
  });
});
