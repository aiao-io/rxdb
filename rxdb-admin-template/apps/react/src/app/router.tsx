import { useI18n } from '@aiao/rxdb-i18n-react';
import { spaceRoutes } from '@rxdb-admin-template/collaboration/auth';
import { useRouteError, type LazyRouteFunction, type RouteObject } from 'react-router-dom';
import AppLayout from './app';
import LoginPage from './pages/login-page';
import setup_rxdb from './rxdb/setup_rxdb';
import { requireLogin } from './shell/auth-gate';

interface RouteModule {
  default: React.ComponentType;
}

/** 搜索页 loader 失败（如本地适配器连不上）时的可读失败态，避免白屏。 */
function SearchLoadError() {
  const { t } = useI18n();
  const error = useRouteError();
  return (
    <div className='page-host items-center justify-center gap-2 p-8' data-testid='search-load-failed' role='alert'>
      <span className='text-error font-semibold'>{t('app.loadFailed')}</span>
      <span>{error instanceof Error ? error.message : t('app.searchLoadFailed')}</span>
    </div>
  );
}

/**
 * 首次进入时，登录门禁（布局路由的 loader）与懒加载页面就绪之前不渲染任何内容：未登录的人不会先看到后台外壳，
 * 与 Angular（阻塞式首次导航）、Vue（首次导航结束后才挂载）一致。
 */
function InitialLoad() {
  return null;
}

const lazyRoute =
  (importFn: () => Promise<RouteModule>): LazyRouteFunction<RouteObject> =>
  async () => {
    const { default: Component } = await importFn();
    return { Component };
  };

export const routes: RouteObject[] = [
  // 登录页在后台外壳之外；其余页面都要先登录（布局路由的 loader 是全站登录门禁）。
  // 登录页随入口一起加载、不拆分包：登录成功后整页载入目标地址（ADMIN-US-222），那次页面加载不会再取登录页；
  // 协作的离线外壳只缓存本次页面加载取过的资源，离线时缓存授权过期要打得开登录页（C01）
  { path: '/login', Component: LoginPage },
  {
    path: '/',
    element: <AppLayout />,
    HydrateFallback: InitialLoad,
    loader: requireLogin,
    children: [
      { index: true, lazy: lazyRoute(() => import('./pages/start-page')) },
      { path: 'dashboard', lazy: lazyRoute(() => import('./pages/dashboard-page')) },
      {
        path: 'entities',
        lazy: lazyRoute(() => import('./pages/entity-shell')),
        children: [{ path: ':namespace/:name', lazy: lazyRoute(() => import('./pages/entity-list-page')) }]
      },
      {
        path: 'search',
        lazy: lazyRoute(() => import('./pages/search-page')),
        errorElement: <SearchLoadError />,
        loader: async (args): Promise<null> => {
          // 路由的各级 loader 并行执行：先等登录门禁放行，未登录时这里不碰库。没有登录身份时的工作台是不注册适配器的
          // 占位实例，连它会当场报错（ADMIN-US-222）
          await requireLogin(args);
          // search 插件声明 inject: ['adapter:local']，渲染期同步调用 db.search()
          // 需要本地适配器先连上（深链直进时连接尚未建立会抛 plugin is not installed）
          const db = setup_rxdb();
          const adapterName = db.config.sync.local?.adapter;
          if (adapterName) await db.connect(adapterName);
          return null;
        }
      },
      // 空间列表页与空间子树（ADMIN-US-237）：子树的段由协作包的路由清单生成，三端同一份；同一个页面按地址挂分区，
      // 不带段或段不在清单里时替换成第一段
      { path: 's', lazy: lazyRoute(() => import('./pages/space-page')) },
      {
        path: 's/:space',
        lazy: lazyRoute(() => import('./pages/space-page')),
        children: [
          { index: true, element: null },
          // 实体页（ADMIN-US-238）：与本机数据同一套实体壳与列表页，库来自空间页的 RxDBProvider（空间库）
          {
            path: 'entities',
            lazy: lazyRoute(() => import('./pages/entity-shell')),
            children: [{ path: ':namespace/:name', lazy: lazyRoute(() => import('./pages/entity-list-page')) }]
          },
          ...spaceRoutes
            .filter(route => route.section !== 'entities')
            .map(route => ({ path: route.path, element: null })),
          { path: '*', element: null }
        ]
      },
      // 旧地址重定向到最近空间或空间列表页（保留邀请片段）
      { path: 'collaboration', lazy: lazyRoute(() => import('./pages/collaboration-redirect')) },
      { path: 'backup', lazy: lazyRoute(() => import('./pages/backup-page')) }
    ]
  }
];
