import type { EntityType } from '@aiao/rxdb';
import type { I18n } from '@aiao/rxdb-i18n';
import { I18nProvider } from '@aiao/rxdb-i18n-react';
import type { SearchResult, SearchState } from '@aiao/rxdb-plugin-search';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { createMemoryRouter, MemoryRouter, Route, RouterProvider, Routes, type RouteObject } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ENTITIES } from '../entities/workbench-entities';
import { createWorkbenchI18n } from '../i18n/workbench-i18n';
import { routes } from '../router';
import EntityListPage from './entity-list-page';
import EntityShell from './entity-shell';
import SearchPage from './search-page';
import StartPage from './start-page';

const mocks = vi.hoisted(() => ({
  database: {
    config: { entities: [] as EntityType[], sync: { local: { adapter: 'sqlite-wasm' } } },
    connect: vi.fn<(adapter: string) => Promise<void>>()
  },
  requireLogin: vi.fn<() => Promise<null>>(),
  search: {
    query: '笔记本',
    state: 'success' as SearchState,
    error: undefined as { message: string } | undefined,
    results: [] as SearchResult[],
    hasMore: false,
    setQuery: vi.fn(),
    loadMore: vi.fn()
  }
}));

vi.mock('@aiao/rxdb-react', () => ({ useRxDB: () => mocks.database }));
vi.mock('@aiao/rxdb-plugin-search-react', () => ({ useSearch: () => mocks.search }));
vi.mock('@aiao/rxdb-admin-react', () => ({ useAdminStore: () => ({ extension: { searchPageSize: 20 } }) }));
vi.mock('@aiao/rxdb-model-react', () => ({
  EntityList: ({ namespace, name }: { namespace: string; name: string }) => (
    <div data-testid='entity-list' data-namespace={namespace} data-name={name} />
  )
}));
vi.mock('../app', () => ({ default: () => null }));
vi.mock('./login-page', () => ({ default: () => null }));
vi.mock('../rxdb/setup_rxdb', () => ({ default: () => mocks.database }));
vi.mock('../shell/auth-gate', () => ({ requireLogin: mocks.requireLogin }));
vi.mock('../shell/workbench-shell', () => ({
  SEARCH_PAGE_SIZE_KEY: 'searchPageSize',
  normalizeSearchPageSize: (value: unknown) => (typeof value === 'number' ? value : 20),
  workbenchShell: { preferences: {} }
}));

const runtimes: I18n[] = [];

function renderPage(page: ReactNode, path = '/') {
  const runtime = createWorkbenchI18n(undefined, 'zh-CN');
  runtimes.push(runtime);
  return {
    runtime,
    ...render(
      <I18nProvider value={runtime}>
        <MemoryRouter initialEntries={[path]}>{page}</MemoryRouter>
      </I18nProvider>
    )
  };
}

/** 用真实的数据路由渲染路由表：loader、懒加载与 errorElement 都按 react-router 的真实流程走。 */
function renderRoutes(routeObjects: RouteObject[], path: string) {
  const runtime = createWorkbenchI18n(undefined, 'zh-CN');
  runtimes.push(runtime);
  const router = createMemoryRouter(routeObjects, { initialEntries: [path] });
  return {
    runtime,
    router,
    ...render(
      <I18nProvider value={runtime}>
        <RouterProvider router={router} />
      </I18nProvider>
    )
  };
}

/** 应用路由表里本机数据子树的搜索路由（含 loader 与 errorElement），连同布局路由的首次加载占位单独渲染。 */
function searchRoute(): RouteObject {
  const layout = routes.find(entry => entry.path === '/');
  const local = layout?.children?.find(child => child.path === 'local');
  const route = local?.children?.find(child => child.path === 'search');
  if (!layout || !route) throw new Error('应用路由表缺少 local/search 路由');
  return { ...route, path: '/search', HydrateFallback: layout.HydrateFallback } as RouteObject;
}

/** 数据库连接的可控替身：连接结果由用例决定何时落定。 */
function controlConnection(): { resolve: () => void; reject: (cause: unknown) => void } {
  let resolve: () => void = () => undefined;
  let reject: (cause: unknown) => void = () => undefined;
  mocks.database.connect.mockReturnValue(
    new Promise<void>((done, fail) => {
      resolve = done;
      reject = fail;
    })
  );
  return { resolve, reject };
}

beforeEach(() => {
  mocks.database.connect.mockReset();
  mocks.requireLogin.mockReset();
  mocks.requireLogin.mockResolvedValue(null);
  mocks.search.query = '笔记本';
  mocks.search.hasMore = false;
  mocks.search.setQuery.mockReset();
  mocks.search.loadMore.mockReset();
});

afterEach(() => {
  cleanup();
  for (const runtime of runtimes.splice(0)) runtime.destroy();
});

describe('工作台页面国际化', () => {
  beforeEach(() => {
    mocks.database.config.entities = [...ENTITIES];
    mocks.search.state = 'success';
    mocks.search.error = undefined;
    mocks.search.results = [
      { entity: 'Asset', collection: 'asset', id: 'asset-1', rank: 0, matchedField: 'name', snippet: '研发笔记本' }
    ];
  });

  it('首页入口随语言即时更新，保持相同路由', async () => {
    const view = renderPage(<StartPage />);
    expect(view.getByRole('heading', { name: '开始使用工作台' })).toBeTruthy();
    await act(async () => view.runtime.setLocale('en'));
    expect(view.getByRole('heading', { name: 'Get started with your workbench' })).toBeTruthy();
    expect(view.getByRole('link', { name: 'Open workbench' }).getAttribute('href')).toBe('/local/entities');
    expect(view.getByRole('link', { name: 'Restore from backup' }).getAttribute('href')).toBe('/local/backup');
  });

  it('搜索界面和命中字段标签切换语言，记录内容与查询值保持原样', async () => {
    const view = renderPage(<SearchPage />);
    expect(view.getByText('资产 · 名称')).toBeTruthy();
    await act(async () => view.runtime.setLocale('en'));
    expect(view.getByRole('heading', { name: 'Full-text search' })).toBeTruthy();
    expect(view.getByText('Assets · Name')).toBeTruthy();
    expect(view.getByText('研发笔记本')).toBeTruthy();
    const input = view.getByRole('textbox', { name: 'Full-text search' }) as HTMLInputElement;
    expect(input.placeholder).toBe('Search categories, assets, and maintenance records…');
    expect(input.value).toBe('笔记本');
  });

  it('搜索失败提示随语言更新并保留原始故障原因', async () => {
    mocks.search.state = 'error';
    mocks.search.error = { message: 'database unavailable' };
    const view = renderPage(<SearchPage />);
    expect(view.getByRole('alert').textContent).toBe('搜索失败：database unavailable');
    await act(async () => view.runtime.setLocale('en'));
    expect(view.getByRole('alert').textContent).toBe('Search failed: database unavailable');
  });

  it('未知实体的失败态翻译提示，保留实际路由身份', async () => {
    const view = renderPage(
      <Routes>
        <Route path='/entities/:namespace/:name' element={<EntityListPage />} />
      </Routes>,
      '/entities/assets/Unknown'
    );
    expect(view.getByRole('alert').textContent).toContain('未找到实体 assets/Unknown');
    await act(async () => view.runtime.setLocale('en'));
    expect(view.getByRole('alert').textContent).toContain('Entity assets/Unknown was not found.');
  });

  it('没有可见实体时翻译空状态', async () => {
    mocks.database.config.entities = [];
    const view = renderPage(<EntityShell />);
    expect(view.getByRole('alert').textContent).toBe('没有可见实体');
    await act(async () => view.runtime.setLocale('en'));
    expect(view.getByRole('alert').textContent).toBe('No visible entities');
  });
});

describe('实体页面渲染分支', () => {
  beforeEach(() => {
    mocks.database.config.entities = [...ENTITIES];
  });

  it('已登记的实体渲染实体列表并透传路由里的命名空间与名称，不出现失败态', () => {
    const view = renderRoutes(
      [{ path: '/entities/:namespace/:name', Component: EntityListPage }],
      '/entities/assets/Asset'
    );
    const list = view.getByTestId('entity-list');
    expect(list.dataset).toMatchObject({ namespace: 'assets', name: 'Asset' });
    expect(view.queryByTestId('entity-load-failed')).toBeNull();
  });

  it('路由参数变化后失败态跟随新的实体身份', async () => {
    const view = renderRoutes(
      [{ path: '/entities/:namespace/:name', Component: EntityListPage }],
      '/entities/assets/Unknown'
    );
    expect(view.getByRole('alert').textContent).toContain('assets/Unknown');

    await act(async () => view.router.navigate('/entities/assets/Other'));
    expect(view.getByRole('alert').textContent).toContain('assets/Other');
    expect(view.getByRole('alert').textContent).not.toContain('assets/Unknown');
  });

  it('存在可见实体时访问实体壳页会重定向到首个实体，不显示空状态', async () => {
    const view = renderRoutes(
      [
        {
          path: '/entities',
          Component: EntityShell,
          children: [{ path: ':namespace/:name', element: <div data-testid='route-stub' /> }]
        }
      ],
      '/entities'
    );
    expect(await view.findByTestId('route-stub')).toBeTruthy();
    expect(view.router.state.location.pathname).toBe('/entities/assets/Asset');
    expect(view.getByTestId('entity-shell')).toBeTruthy();
    expect(view.queryByRole('alert')).toBeNull();
  });
});

describe('搜索页连接与结果状态', () => {
  beforeEach(() => {
    mocks.database.config.entities = [...ENTITIES];
    mocks.search.state = 'idle';
    mocks.search.error = undefined;
    mocks.search.results = [];
  });

  it('先等登录门禁放行再连接本地适配器，连接成功后渲染搜索界面', async () => {
    const connection = controlConnection();
    const view = renderRoutes([searchRoute()], '/search');
    await vi.waitFor(() => expect(mocks.database.connect).toHaveBeenCalledWith('sqlite-wasm'));
    expect(mocks.requireLogin).toHaveBeenCalledTimes(1);
    expect(view.queryByTestId('search-page')).toBeNull();

    connection.resolve();
    expect(await view.findByTestId('search-page')).toBeTruthy();
  });

  it('登录门禁未放行时不碰库', async () => {
    mocks.requireLogin.mockRejectedValue(new Error('未登录'));
    const view = renderRoutes([searchRoute()], '/search');
    expect(await view.findByTestId('search-load-failed')).toBeTruthy();
    expect(mocks.database.connect).not.toHaveBeenCalled();
  });

  it('数据库连接失败时显示翻译后的标题并保留原始原因', async () => {
    mocks.database.connect.mockRejectedValue(new Error('wasm blocked'));
    const view = renderRoutes([searchRoute()], '/search');
    const alert = await view.findByTestId('search-load-failed');
    expect(alert.getAttribute('role')).toBe('alert');
    expect(alert.textContent).toBe('加载失败wasm blocked');

    await act(async () => view.runtime.setLocale('en'));
    expect(view.getByTestId('search-load-failed').textContent).toBe('Loading failedwasm blocked');
    expect(view.queryByTestId('search-page')).toBeNull();
  });

  it('连接失败原因不是错误对象时显示统一提示，失败后切换语言随之重译', async () => {
    mocks.database.connect.mockRejectedValue('blocked');
    const view = renderRoutes([searchRoute()], '/search');
    expect((await view.findByTestId('search-load-failed')).textContent).toBe('加载失败搜索页初始化失败，请刷新重试');

    await act(async () => view.runtime.setLocale('en'));
    expect(view.getByTestId('search-load-failed').textContent).toBe(
      'Loading failedSearch could not be initialized. Please refresh and try again.'
    );
  });

  it('连接以空消息的错误失败时仍显示失败态', async () => {
    mocks.database.connect.mockRejectedValue(new Error(''));
    const view = renderRoutes([searchRoute()], '/search');
    expect(await view.findByTestId('search-load-failed')).toBeTruthy();
    expect(view.queryByTestId('search-page')).toBeNull();
  });

  it('搜索中、无匹配与有更多结果的提示随语言更新，空白查询不显示无匹配', async () => {
    mocks.search.query = '';
    mocks.search.state = 'empty';
    const view = renderPage(<SearchPage />);
    const status = (): string | null => view.getByTestId('search-results').textContent;
    expect(status()).toBe('');

    mocks.search.query = '没有的词';
    view.rerender(
      <I18nProvider value={view.runtime}>
        <MemoryRouter>
          <SearchPage />
        </MemoryRouter>
      </I18nProvider>
    );
    expect(status()).toBe('无匹配结果');

    mocks.search.state = 'loading';
    await act(async () => view.runtime.setLocale('en'));
    expect(status()).toBe('Searching…');
  });

  it('有更多结果时显示加载更多按钮，点击触发翻页，加载中禁用并改写文案', async () => {
    mocks.search.state = 'success';
    mocks.search.hasMore = true;
    const view = renderPage(<SearchPage />);
    const button = view.getByRole('button', { name: '加载更多' }) as HTMLButtonElement;
    expect(button.disabled).toBe(false);
    fireEvent.click(button);
    expect(mocks.search.loadMore).toHaveBeenCalledTimes(1);

    mocks.search.state = 'loading';
    await act(async () => view.runtime.setLocale('en'));
    const loading = view.getByRole('button', { name: 'Loading…' }) as HTMLButtonElement;
    expect(loading.disabled).toBe(true);
  });

  it('输入框的内容写回查询词', () => {
    const view = renderPage(<SearchPage />);
    fireEvent.change(view.getByTestId('search-input'), { target: { value: '服务器' } });
    expect(mocks.search.setQuery).toHaveBeenCalledWith('服务器');
  });
});
