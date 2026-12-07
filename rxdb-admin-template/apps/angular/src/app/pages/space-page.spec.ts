import type { I18n } from '@aiao/rxdb-i18n';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import type { CollaborationOptions, mountCollaboration, TeamDatabaseFactory } from '@rxdb-admin-template/collaboration';
import { collaborationEnglish } from '@rxdb-admin-template/collaboration/messages';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { collaborationLabels } from '../entities/collaboration-labels';
import { WORKBENCH_SCHEMA_VERSION } from '../entities/workbench-entities';
import { createWorkbenchI18n } from '../i18n/workbench-i18n';
import SpacePage from './space-page';

const mocks = vi.hoisted(() => ({
  database: { name: 'workbench-database' },
  shell: { i18n: undefined as unknown as I18n },
  dispose: vi.fn<() => void>(),
  mount: vi.fn<typeof mountCollaboration>(),
  createTeamDatabase: vi.fn<TeamDatabaseFactory>()
}));

vi.mock('@rxdb-admin-template/collaboration', async importOriginal => {
  const original = await importOriginal<typeof import('@rxdb-admin-template/collaboration')>();
  // 授权快照的替身与内核同形（ADMIN-US-242：写数据与路由的门都查功能权限表）；还没进工作台，授权未知
  const access = original.spaceAccessOf(null, { status: 'unknown', permissions: [] });
  return {
    ...original,
    mountCollaboration: mocks.mount,
    // 同步工作台内核的替身：还没进空间，没有空间库
    defaultSyncWorkbench: () => ({
      spaceDatabase: undefined,
      branchOpen: false,
      access,
      subscribe: () => () => undefined
    })
  };
});
vi.mock('@aiao/rxdb-angular', () => ({ useRxDB: () => mocks.database }));
vi.mock('../rxdb/team-database', () => ({ createTeamDatabase: mocks.createTeamDatabase }));
vi.mock('../shell/workbench-shell', () => ({ workbenchShell: mocks.shell }));
// 预取只 import()、不渲染：实体壳与列表页换成空模块，单测不拉进实体页的依赖
vi.mock('./entity-shell', () => ({ default: class {} }));
vi.mock('./entity-list-page', () => ({ default: class {} }));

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

/** 创建页面并等首帧渲染完成，此时 afterNextRender 回调已经执行。 */
async function renderPage() {
  const fixture = TestBed.createComponent(SpacePage);
  await fixture.whenStable();
  return fixture;
}

describe('工作台布局接线（ADMIN-US-237）', () => {
  beforeEach(() => {
    mocks.shell.i18n = createWorkbenchI18n();
    mocks.mount.mockReset().mockReturnValue(mocks.dispose);
    mocks.dispose.mockReset();
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideRouter([{ path: '**', children: [] }])]
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    mocks.shell.i18n.destroy();
  });

  it('首帧渲染后把页面自己的宿主元素交给协作界面', async () => {
    const fixture = await renderPage();
    expect(mocks.mount).toHaveBeenCalledTimes(1);
    const { host } = lastMount();
    expect(host.tagName).toBe('DIV');
    // 宿主在路由的门里（ADMIN-US-242）：门包住协作界面与实体页出口
    const root = fixture.nativeElement as HTMLElement;
    expect(host.parentElement?.parentElement).toBe(root.querySelector('[data-testid="space-access-gate"]'));
    expect(root.querySelector('[data-testid="space-page"]')?.contains(host)).toBe(true);
    expect(host.isConnected).toBe(true);
  });

  it('翻译委托工作台运行时，语言切换后输出对应语言并原样传递占位参数', async () => {
    await renderPage();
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
    const fixture = await renderPage();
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
    fixture.destroy();
    expect(mocks.shell.i18n.changes$.observed).toBe(false);
  });

  it('D-28：不再把本机数据的读取交给协作界面（「从本机数据导入」已移除）', async () => {
    await renderPage();
    expect(lastMount().options).not.toHaveProperty('importAnonymous');
  });

  it('把应用的实体与字段标签交给协作界面', async () => {
    await renderPage();
    expect(lastMount().options.labels).toBe(collaborationLabels);
  });

  it('把本端的团队库工厂交给协作界面', async () => {
    await renderPage();
    expect(lastMount().options.createTeamDatabase).toBe(mocks.createTeamDatabase);
  });
  it('把应用内置的数据模式编号交给协作界面（ADMIN-US-246 步骤二，三端同名用例）', async () => {
    await renderPage();
    expect(lastMount().options.schemaVersion).toBe(WORKBENCH_SCHEMA_VERSION);
  });

  it('预取（ADMIN-US-239）也取账号菜单按需加载的工作台库模块与旧地址的重定向页：离线时「此设备上的数据」照样能移除副本（ADMIN-US-234 AC#6），离线打开 /local/… 照样落到工作台（ADMIN-US-267 AC#3）', async () => {
    await renderPage();
    const { prefetch } = lastMount().options;
    if (!prefetch) throw new Error('缺少预取接线');
    const modules = await prefetch();
    expect(modules).toContain(await import('./entity-shell'));
    expect(modules).toContain(await import('./entity-list-page'));
    expect(modules).toContain(await import('../rxdb/team-database'));
    expect(modules).toContain(await import('./legacy-redirect'));
  });

  it('销毁时释放协作界面，且只释放一次', async () => {
    const fixture = await renderPage();
    expect(mocks.dispose).not.toHaveBeenCalled();

    fixture.destroy();
    expect(mocks.dispose).toHaveBeenCalledTimes(1);
    TestBed.resetTestingModule();
    expect(mocks.dispose).toHaveBeenCalledTimes(1);
  });

  it('首帧渲染前就销毁的页面不会挂载，也不会产生多余的释放', async () => {
    const early = TestBed.createComponent(SpacePage);
    early.destroy();
    const alive = await renderPage();

    expect(mocks.mount).toHaveBeenCalledTimes(1);
    // 宿主在路由的门里（ADMIN-US-242）
    expect(
      (alive.nativeElement as HTMLElement)
        .querySelector('[data-testid="space-access-gate"]')
        ?.contains(lastMount().host)
    ).toBe(true);
    expect(mocks.dispose).not.toHaveBeenCalled();
  });

  it('销毁后重新创建会重新接线，前一次挂载的释放不会重复', async () => {
    const first = await renderPage();
    const firstHost = lastMount().host;
    first.destroy();
    expect(mocks.dispose).toHaveBeenCalledTimes(1);

    await renderPage();
    expect(mocks.mount).toHaveBeenCalledTimes(2);
    expect(lastMount().host).not.toBe(firstHost);
    expect(mocks.dispose).toHaveBeenCalledTimes(1);
  });

  it('分区与变更请求来自站点根下的地址（工作台不进地址）；协作界面经路由桥导航后位置跟着变；段不在路由清单里或页面未交付时替换成第一段', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/changes/p1');
    await renderPage();
    const { route } = lastMount().options;
    expect(route.current()).toEqual({ section: 'changes', changeId: 'p1', search: '' });
    const listener = vi.fn();
    route.subscribe(listener);
    route.navigate('/history');
    await vi.waitFor(() => expect(route.current().section).toBe('history'));
    expect(listener).toHaveBeenCalled();
    expect(route.current()).toEqual({ section: 'history', changeId: null, search: '' });
    route.navigate('/retired');
    await vi.waitFor(() => expect(router.url).toBe('/entities'));
    expect(route.current().section).toBe('entities');
    // 分支页已交付（ADMIN-US-253）：不再替换成第一段
    route.navigate('/history');
    await vi.waitFor(() => expect(route.current().section).toBe('history'));
    route.navigate('/branches');
    await vi.waitFor(() => expect(router.url).toBe('/branches'));
    expect(route.current().section).toBe('branches');
  });

  it('同一分区里只换了查询（历史页的位置写在查询里，ADMIN-US-258）也通知协作界面按新地址重绘；地址不变不再通知', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/history');
    await renderPage();
    const { route } = lastMount().options;
    const listener = vi.fn();
    route.subscribe(listener);
    route.navigate('/history?branch=x');
    await vi.waitFor(() => expect(listener).toHaveBeenCalledTimes(1));
    expect(router.url).toBe('/history?branch=x');
    expect(route.current()).toEqual({ section: 'history', changeId: null, search: '?branch=x' });
    await router.navigateByUrl('/history?branch=x', { onSameUrlNavigation: 'reload' });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('审计页的筛选写在查询里（ADMIN-US-259 AC#4）：直接打开带筛选的地址，位置带上查询；只换查询时位置里的查询跟着变并通知；去掉筛选后查询为空', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/audit?category=members&actor=u-yi');
    await renderPage();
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
