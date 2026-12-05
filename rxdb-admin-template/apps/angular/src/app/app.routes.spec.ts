import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  Router,
  RouterOutlet,
  UrlSegment,
  UrlSegmentGroup,
  type Route,
  type Routes
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  carriesInvitation,
  deliveredSpaceRoutes,
  spaceRoutes,
  workbenchPath
} from '@rxdb-admin-template/collaboration/auth';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { legacySpaceMatcher, routes, workbenchIndex } from './app.routes';
import { requireLogin, requireSpaceLeave } from './shell/auth-gate';

/** 路由占位页：重定向的目标只需要能匹配到路由。 */
@Component({ selector: 'app-route-stub', template: '' })
class RouteStub {}

/** 带出口的占位页：真实路由表里的页面换成它，嵌套的子路由照样能激活。 */
@Component({ selector: 'app-outlet-stub', imports: [RouterOutlet], template: '<router-outlet />' })
class OutletStub {}

/** 外壳路由（登录页之外的全部页面）。 */
function shellRoute(): Route {
  const shell = routes.find(route => route.path === '' && route.children);
  if (!shell) throw new Error('路由表缺少外壳路由');
  return shell;
}

/** 在外壳路由的子路由里按路径找一项。 */
function childOf(path: string, parent: Route = shellRoute()): Route {
  const child = parent.children?.find(route => route.path === path);
  if (!child) throw new Error(`路由表缺少 ${path}`);
  return child;
}

/** 工作台布局路由：站点根下的无路径父路由，挂工作台的重定向与业务段。 */
function workbenchRoute(): Route {
  const workbench = shellRoute().children?.find(route => route.children?.some(child => child.redirectTo !== undefined));
  if (!workbench) throw new Error('路由表缺少工作台布局路由');
  return workbench;
}

const paths = (list: Route[] | undefined) => list?.map(route => route.path);

/** 懒加载路由的组件类名（只用来加载轻量页面，不加载协作界面与实体页那些重的模块）。 */
async function componentName(route: Route | undefined): Promise<string | undefined> {
  const loaded = (await route?.loadComponent?.()) as { default?: { name: string } } | undefined;
  return loaded?.default?.name;
}

describe('应用路由表（ADMIN-US-237：站点根是工作台，本机数据在 /local 子树）', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('登录门禁与离开拦截挂在外壳路由上，工作台与本机数据两个子树都经过它', () => {
    expect(shellRoute().canActivateChild).toEqual([requireLogin, requireSpaceLeave]);
    const shellChildren = shellRoute().children ?? [];
    expect(shellChildren).toContain(workbenchRoute());
    expect(shellChildren).toContain(childOf('local'));
  });

  it('工作台布局挂在站点根（无路径的父路由）：站点根重定向，实体页，其余段来自路由清单里页面已交付的段', () => {
    const workbench = workbenchRoute();
    expect(workbench.path).toBe('');
    expect(workbench.loadComponent).toBeTypeOf('function');
    expect(paths(workbench.children)).toEqual([
      '',
      'entities',
      ...deliveredSpaceRoutes.filter(route => route.section !== 'entities').map(route => route.path)
    ]);
    expect(workbench.children?.[0]).toMatchObject({ pathMatch: 'full', redirectTo: workbenchIndex });
    expect(paths(childOf('entities', workbench).children)).toEqual([':namespace/:name']);
    // 审计页已交付（ADMIN-US-259）进路由表；页面尚未交付的段（分支页）不进
    expect(paths(workbench.children)).toContain('audit');
    expect(paths(workbench.children)).not.toContain('branches');
  });

  it('本机数据子树 /local：本机数据的布局（横幅）下是开始页、dashboard、实体页、search、backup，不经过工作台布局', async () => {
    const local = childOf('local');
    expect(await componentName(local)).toBe('LocalLayout');
    expect(paths(local.children)).toEqual(['', 'dashboard', 'entities', 'search', 'backup']);
    expect(paths(childOf('entities', local).children)).toEqual([':namespace/:name']);
    expect(workbenchRoute().children).not.toContain(local);
  });

  it('过渡重定向与旧地址：/dashboard、/search、/backup 到本机数据的同名页面；/s、/s/…、/collaboration 到旧地址重定向页；原来的空间子树与空间列表页没有了', async () => {
    const children = shellRoute().children ?? [];
    for (const path of ['dashboard', 'search', 'backup'])
      expect(await componentName(childOf(path))).toBe('LocalRedirect');
    expect(await componentName(childOf('collaboration'))).toBe('LegacyRedirect');
    expect(await componentName(children.find(route => route.matcher === legacySpaceMatcher))).toBe('LegacyRedirect');
    expect(children.some(route => route.path === 's' || route.path?.startsWith('s/'))).toBe(false);
  });

  it('兜底 ** 在外壳路由的最后，回到工作台的第一个页面；排在 /local 子树、过渡重定向与旧地址之后，不吞掉它们', () => {
    const children = shellRoute().children ?? [];
    expect(children.at(-1)).toMatchObject({ path: '**', redirectTo: workbenchIndex });
    expect(children.filter(route => route.path === '**')).toHaveLength(1);
    // 工作台的布局路由里没有兜底：它在路由表里排在前面，放在里面会吞掉后面的兄弟路由
    expect(workbenchRoute().children?.some(route => route.path === '**')).toBe(false);
  });
});

describe('站点根的重定向（ADMIN-US-237：概览交付之前落到第一个实体页）', () => {
  afterEach(() => TestBed.resetTestingModule());

  /** 站点根的重定向与实体页的占位，返回路由器。 */
  function indexRouter(): Router {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: '', pathMatch: 'full', redirectTo: workbenchIndex },
          { path: 'entities', component: RouteStub }
        ])
      ]
    });
    return TestBed.inject(Router);
  }

  it('站点根到 /entities', async () => {
    const router = indexRouter();
    await router.navigateByUrl('/');
    expect(router.url).toBe('/entities');
  });

  it('保留查询参数与片段：邀请链接 /#join=… 要一路带到「还不是成员」页（AC#6）', async () => {
    const router = indexRouter();
    await router.navigateByUrl('/?view=x&tag=a&tag=b#join=abc');
    expect(router.url).toBe('/entities?view=x&tag=a&tag=b#join=abc');
  });
});

describe('旧地址的匹配（ADMIN-US-237 AC#6）', () => {
  const segments = (...parts: string[]) => parts.map(part => new UrlSegment(part, {}));
  const match = (...parts: string[]) => legacySpaceMatcher(segments(...parts), new UrlSegmentGroup([], {}), {});

  it('第一段是 s 就整条消费：/s、/s/:空间、/s/:空间/<段>（任意深度）', () => {
    expect(match('s')?.consumed).toHaveLength(1);
    expect(match('s', 'a~app')?.consumed).toHaveLength(2);
    expect(match('s', 'a~app', 'changes', 'p1')?.consumed).toHaveLength(4);
  });

  it('其他地址不匹配：第一段只是以 s 开头的段、站点根与工作台的业务段', () => {
    expect(match()).toBeNull();
    expect(match('settings')).toBeNull();
    expect(match('changes', 's')).toBeNull();
  });
});

/** 外壳路由下的重定向页（过渡重定向与旧地址）：匹配时保持真实，别的页面换成占位。 */
const isRedirectPage = (route: Route): boolean =>
  route.matcher !== undefined ||
  (!route.children && ['dashboard', 'search', 'backup', 'collaboration'].includes(route.path ?? ''));

/** 路由表里的页面换成带出口的占位（懒加载的重页面不进单测），子路由、重定向与匹配器保持原样。 */
function stubPage(route: Route): Route {
  return {
    ...route,
    ...(route.loadComponent ? { loadComponent: () => OutletStub } : {}),
    ...(route.children ? { children: route.children.map(stubPage) } : {})
  };
}

/** 真实路由表：登录页与外壳路由的子树；去掉登录门禁，页面换成占位，重定向页与兜底保持真实。 */
function matchingRoutes(): Routes {
  const children = (shellRoute().children ?? []).map(route => (isRedirectPage(route) ? route : stubPage(route)));
  return [
    { path: 'login', component: RouteStub },
    { path: '', children }
  ];
}

describe('真实路由表的匹配（页面换成占位，重定向页保持真实）', () => {
  let harness: RouterTestingHarness;
  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideRouter(matchingRoutes())]
    });
    harness = await RouterTestingHarness.create();
  });
  afterEach(() => TestBed.resetTestingModule());

  /** 打开地址，等重定向结束，返回最终的地址与命中的路由链（从外壳路由起各级路由的路径）。 */
  async function open(url: string) {
    await harness.navigateByUrl(url);
    await harness.fixture.whenStable();
    const router = TestBed.inject(Router);
    const chain: (string | undefined)[] = [];
    for (let snapshot = router.routerState.snapshot.root.firstChild; snapshot; snapshot = snapshot.firstChild)
      chain.push(snapshot.routeConfig?.path);
    return { url: router.url, chain };
  }

  it.each<[string, string, (string | undefined)[]]>([
    // 工作台：站点根下的业务路由，一个无路径的父路由下
    ['/entities/assets/Asset?x=1', '/entities/assets/Asset?x=1', ['', '', 'entities', ':namespace/:name']],
    ['/changes', '/changes', ['', '', 'changes']],
    ['/changes/p1', '/changes/p1', ['', '', 'changes/:id']],
    ['/history', '/history', ['', '', 'history']],
    ['/notifications', '/notifications', ['', '', 'notifications']],
    ['/members', '/members', ['', '', 'members']],
    // 站点根落到第一个实体页，保留查询与片段
    ['/', '/entities', ['', '', 'entities']],
    ['/?view=x#join=abc', '/entities?view=x#join=abc', ['', '', 'entities']],
    // 本机数据子树：不经过工作台布局
    ['/local', '/local', ['', 'local', '']],
    ['/local/dashboard', '/local/dashboard', ['', 'local', 'dashboard']],
    ['/local/entities/assets/Asset', '/local/entities/assets/Asset', ['', 'local', 'entities', ':namespace/:name']],
    ['/local/search?q=1', '/local/search?q=1', ['', 'local', 'search']],
    ['/local/backup', '/local/backup', ['', 'local', 'backup']],
    // 过渡重定向：工作台的概览、搜索与备份交付之前到本机数据的同名页面，保留查询与片段
    ['/dashboard?q=1#x', '/local/dashboard?q=1#x', ['', 'local', 'dashboard']],
    ['/search', '/local/search', ['', 'local', 'search']],
    ['/backup', '/local/backup', ['', 'local', 'backup']],
    // 旧地址：到站点根或工作台的同名页面，保留查询与邀请片段
    ['/s', '/entities', ['', '', 'entities']],
    ['/s/a~app/changes/p1?view=x#frag', '/changes/p1?view=x#frag', ['', '', 'changes/:id']],
    ['/collaboration#join=abc', '/entities#join=abc', ['', '', 'entities']],
    // 登录页在外壳之外，兜底不吞掉它
    ['/login', '/login', ['login']]
  ])('%s → %s', async (from, to, chain) => {
    expect(await open(from)).toEqual({ url: to, chain });
  });

  it.each(spaceRoutes.filter(route => !route.page).map(route => workbenchPath(route.path)))(
    '路由清单里登记、页面尚未交付的段 %s 回到工作台的第一个页面，保留查询与片段',
    async address => {
      expect(await open(`${address}?view=x#frag`)).toEqual({
        url: '/entities?view=x#frag',
        chain: ['', '', 'entities']
      });
    }
  );

  it('旧邀请链接 /collaboration#join=… 一路重定向后，片段里仍是同一份邀请（地址序列化会规范化编码，内容不变）', async () => {
    const ticket = { teamId: 'team~1', appId: 'assets', id: crypto.randomUUID(), token: crypto.randomUUID() };
    const fragment = new URLSearchParams({ join: JSON.stringify(ticket) }).toString();
    const { url } = await open(`/collaboration#${fragment}`);
    expect(url).toMatch(/^\/entities#join=/);
    const link = new URL(url, 'https://app.invalid');
    expect(carriesInvitation(link.href)).toBe(true);
    expect(JSON.parse(new URLSearchParams(link.hash.slice(1)).get('join') ?? '{}')).toEqual(ticket);
  });

  it.each(['/retired', '/a/b/c'])('未知地址 %s 回到工作台的第一个页面，保留查询与片段', async address => {
    expect(await open(`${address}?view=x#frag`)).toEqual({
      url: '/entities?view=x#frag',
      chain: ['', '', 'entities']
    });
  });
});
