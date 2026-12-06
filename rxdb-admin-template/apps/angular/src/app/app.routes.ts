import { inject, type Type } from '@angular/core';
import {
  Router,
  type DefaultExport,
  type RedirectFunction,
  type Route,
  type Routes,
  type UrlMatcher
} from '@angular/router';
import { deliveredSpaceRoutes, workbenchPath } from '@rxdb-admin-template/collaboration/auth';
import LoginPage from './pages/login-page';
import { requireLogin, requireSpaceLeave } from './shell/auth-gate';
import { orUnreachable } from './shell/workbench-unreachable';
import { SPACE_PAGES } from './space-pages';

/**
 * 回到工作台的第一个页面：站点根与兜底共用。工作台的概览（ADMIN-US-247）交付之前是第一个实体页，保留查询与片段
 * （邀请链接 `/#join=…` 要带到「还不是成员」页）。`redirectTo` 的字符串写法不带原地址的查询与片段，所以用函数返回完整的地址树。
 */
export const workbenchIndex: RedirectFunction = ({ queryParams, fragment }) =>
  inject(Router).createUrlTree([workbenchPath('entities')], { queryParams, fragment: fragment ?? undefined });

/** 旧地址 `/s` 与 `/s/:空间/<段>`（任意深度）：第一段是 `s` 就整条消费，交给旧地址重定向页。 */
export const legacySpaceMatcher: UrlMatcher = segments => (segments[0]?.path === 's' ? { consumed: segments } : null);

/** 页面模块的动态导入。 */
type PageImport = () => Promise<DefaultExport<Type<unknown>>>;

/** 不改动的导入（本机数据子树）。 */
const asIs = (load: PageImport): PageImport => load;

/**
 * 实体壳与实体列表页（工作台与本机数据同一套页面，库由所在布局提供，ADMIN-US-238）。
 * @param wrap - 包一层页面导入：工作台里取不到分包时换成说明页（{@link orUnreachable}）
 */
const entityRoutes = (wrap = asIs): Route => ({
  path: 'entities',
  loadComponent: wrap(() => import('./pages/entity-shell')),
  children: [{ path: ':namespace/:name', loadComponent: wrap(() => import('./pages/entity-list-page')) }]
});

export const routes: Routes = [
  // 登录页在后台外壳之外；其余页面都要先登录（外壳路由的 canActivateChild 是全站登录门禁）。
  // 登录页随入口一起加载、不拆分包：登录成功后整页载入目标地址（ADMIN-US-222），那次页面加载不会再取登录页；
  // 协作的离线外壳只缓存本次页面加载取过的资源，离线时缓存授权过期要打得开登录页（C01）
  { path: 'login', component: LoginPage },
  {
    path: '',
    canActivateChild: [requireLogin, requireSpaceLeave],
    children: [
      // 工作台（ADMIN-US-237，D-25：一个部署一个工作台，占用站点根下的业务路由）：工作台布局挂协作界面、重新提供工作台库；
      // 段由协作包的路由清单生成，三端同一份，只收录页面已交付的段。工作台的分包取不到时（离线且此设备从没打开过工作台）
      // 换成说明页（AC#5）
      {
        path: '',
        loadComponent: orUnreachable(() => import('./pages/space-page')),
        children: [
          // 站点根在概览（ADMIN-US-247）交付之前落到第一个实体页；保留查询与片段（邀请链接 `/#join=…` 要带到「还不是成员」页）
          { path: '', pathMatch: 'full', redirectTo: workbenchIndex },
          // 实体页（ADMIN-US-238）：与本机数据同一套实体壳与列表页，库由工作台布局的出口组件重新提供（工作台库）
          entityRoutes(orUnreachable),
          ...deliveredSpaceRoutes
            .filter(route => route.section !== 'entities')
            .map(route => ({ path: route.path, children: [] })),
          // 登记进工作台的自定义页面（ADMIN-US-242 AC#6）：站点根下的 /<段名>，渲染在工作台库的出口里
          ...SPACE_PAGES.map(page => ({ path: page.segment, loadComponent: orUnreachable(page.load) }))
        ]
      },
      // 本机数据（未同步）子树（ADMIN-US-237 步骤二）：入口在账号菜单，页面顶部常驻横幅；库是外壳根上的本机数据库，
      // 不经过工作台布局。搜索页自己等本地适配器连上再渲染
      {
        path: 'local',
        loadComponent: () => import('./pages/local-layout'),
        children: [
          { path: '', pathMatch: 'full', loadComponent: () => import('./pages/start-page') },
          { path: 'dashboard', loadComponent: () => import('./pages/dashboard-page') },
          entityRoutes(),
          { path: 'search', loadComponent: () => import('./pages/search-page') },
          { path: 'backup', loadComponent: () => import('./pages/backup-page') }
        ]
      },
      // 过渡重定向：工作台的概览与搜索（ADMIN-US-247）交付之前到本机数据的同名页面；/backup 已是工作台的备份页（ADMIN-US-268）
      ...['dashboard', 'search'].map(path => ({
        path,
        loadComponent: () => import('./pages/local-redirect')
      })),
      // 旧地址（ADMIN-US-237 AC#6）：/s、/s/:空间/<段> 与 /collaboration 到工作台的同名页面，保留查询参数与邀请片段
      { matcher: legacySpaceMatcher, loadComponent: () => import('./pages/legacy-redirect') },
      { path: 'collaboration', loadComponent: () => import('./pages/legacy-redirect') },
      // 工作台的兜底，必须排在最后（不吞掉上面的 /local 子树、过渡重定向与旧地址）：路由清单里登记、页面尚未交付的段
      // （/protection、/my-changes 等）与其他未知地址回到工作台的第一个页面，保留查询与片段
      { path: '**', redirectTo: workbenchIndex }
    ]
  }
];
