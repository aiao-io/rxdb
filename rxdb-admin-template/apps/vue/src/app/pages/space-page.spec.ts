import type { I18n } from '@aiao/rxdb-i18n';
import type { CollaborationOptions, mountCollaboration, TeamDatabaseFactory } from '@rxdb-admin-template/collaboration';
import { collaborationEnglish } from '@rxdb-admin-template/collaboration/messages';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, type App } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { collaborationLabels } from '../entities/collaboration-labels';
import { WORKBENCH_SCHEMA_VERSION } from '../entities/workbench-entities';
import { createWorkbenchI18n } from '../i18n/workbench-i18n';
import SpacePage from './space-page.vue';

const mocks = vi.hoisted(() => ({
  database: { name: 'workbench-database' },
  shell: { i18n: undefined as unknown as I18n },
  dispose: vi.fn<() => void>(),
  mount: vi.fn<typeof mountCollaboration>(),
  createTeamDatabase: vi.fn<TeamDatabaseFactory>()
}));

vi.mock('@rxdb-admin-template/collaboration', async importOriginal => {
  const original = await importOriginal<typeof import('@rxdb-admin-template/collaboration')>();
  // 授权快照的替身与内核同形（ADMIN-US-242：写数据与路由的门都查功能权限表）；还没打开工作台库，授权未知
  const access = original.spaceAccessOf(null, { status: 'unknown', permissions: [] });
  return {
    ...original,
    mountCollaboration: mocks.mount,
    // 同步工作台内核的替身：还没打开工作台库
    defaultSyncWorkbench: () => ({
      spaceDatabase: undefined,
      branchOpen: false,
      access,
      subscribe: () => () => undefined
    })
  };
});
vi.mock('../rxdb/setup_rxdb', () => ({ default: () => mocks.database }));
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
    mocks.shell.i18n = createWorkbenchI18n();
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
    expect(mocks.shell.i18n.changes$.observed).toBe(false);
    listener.mockClear();
    await mocks.shell.i18n.setLocale('zh-Hans');
    expect(listener).not.toHaveBeenCalled();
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

  it('预取（ADMIN-US-239）也取账号菜单按需加载的工作台库与本机库模块：离线时「此设备上的数据」照样能移除副本（ADMIN-US-234 AC#6）', async () => {
    mountPage();
    const { prefetch } = lastMount().options;
    if (!prefetch) throw new Error('缺少预取接线');
    const modules = await prefetch();
    expect(modules).toContain(await import('./entity-shell.vue'));
    expect(modules).toContain(await import('./entity-list-page.vue'));
    expect(modules).toContain(await import('../rxdb/team-database'));
    expect(modules).toContain(await import('../rxdb/setup_rxdb'));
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
