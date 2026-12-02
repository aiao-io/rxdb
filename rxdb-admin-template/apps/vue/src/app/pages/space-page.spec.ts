import type { I18n } from '@aiao/rxdb-i18n';
import type { CollaborationOptions, mountCollaboration, TeamDatabaseFactory } from '@rxdb-admin-template/collaboration';
import { collaborationEnglish } from '@rxdb-admin-template/collaboration/messages';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, type App } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { collaborationLabels } from '../entities/collaboration-labels';
import { ENTITIES } from '../entities/workbench-entities';
import { createWorkbenchI18n } from '../i18n/workbench-i18n';
import SpacePage from './space-page.vue';

const mocks = vi.hoisted(() => ({
  database: { name: 'workbench-database' },
  shell: { i18n: undefined as unknown as I18n },
  dispose: vi.fn<() => void>(),
  mount: vi.fn<typeof mountCollaboration>(),
  readAnonymousRecords: vi.fn(),
  createTeamDatabase: vi.fn<TeamDatabaseFactory>()
}));

vi.mock('@rxdb-admin-template/collaboration', async importOriginal => {
  const original = await importOriginal<typeof import('@rxdb-admin-template/collaboration')>();
  // 授权快照的替身与内核同形（ADMIN-US-242：写数据与路由的门都查功能权限表）；还没打开工作台库，授权未知
  const access = original.spaceAccessOf(null, { status: 'unknown', permissions: [] });
  return {
    ...original,
    mountCollaboration: mocks.mount,
    readAnonymousRecords: mocks.readAnonymousRecords,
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

/** 协作界面交给匿名导入的数据模式清单：接线只原样转交，用一个最小的清单即可。 */
const schema = { schemaVersion: 1, entities: [] };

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
    mocks.readAnonymousRecords.mockReset();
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

  it('匿名导入用工作台数据库和全部预置实体读取资产，并原样返回读取结果', async () => {
    const records = { 'asset-1': { entity: 'Asset', fields: { name: '研发笔记本' } } };
    mocks.readAnonymousRecords.mockResolvedValue(records);
    mountPage();
    const { importAnonymous } = lastMount().options;
    if (!importAnonymous) throw new Error('缺少匿名导入接线');

    await expect(importAnonymous(schema)).resolves.toBe(records);
    expect(mocks.readAnonymousRecords).toHaveBeenCalledTimes(1);
    const [database, entities, given] = mocks.readAnonymousRecords.mock.calls[0] ?? [];
    expect(database).toBe(mocks.database);
    expect(entities).toBe(ENTITIES);
    expect(given).toBe(schema);
  });

  it('把应用的实体与字段标签交给协作界面', () => {
    mountPage();
    expect(lastMount().options.labels).toBe(collaborationLabels);
  });

  it('把本端的团队库工厂交给协作界面', () => {
    mountPage();
    expect(lastMount().options.createTeamDatabase).toBe(mocks.createTeamDatabase);
  });

  it('匿名导入读取失败时把原始错误交还协作界面处理', async () => {
    const failure = new Error('匿名库不可用');
    mocks.readAnonymousRecords.mockRejectedValue(failure);
    mountPage();

    await expect(lastMount().options.importAnonymous?.(schema)).rejects.toBe(failure);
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
    expect(route.current()).toEqual({ section: 'changes', changeId: 'p1' });
    const listener = vi.fn();
    route.subscribe(listener);
    route.navigate('/history');
    await vi.waitFor(() => expect(route.current().section).toBe('history'));
    expect(listener).toHaveBeenCalled();
    expect(route.current()).toEqual({ section: 'history', changeId: null });
    route.navigate('/retired');
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/entities'));
    expect(route.current().section).toBe('entities');
    // 清单里登记了、页面还没交付的段同样替换成第一段：先确认路由真的到过它，再等替换完成
    const visited: string[] = [];
    router.afterEach(to => void visited.push(to.path));
    route.navigate('/audit');
    await vi.waitFor(() => expect(visited).toEqual(['/audit', '/entities']));
    expect(route.current().section).toBe('entities');
  });
});
