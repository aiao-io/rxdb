import type { Routes } from '@angular/router';
import { spaceRoutes } from '@rxdb-admin-template/collaboration/auth';
import LoginPage from './pages/login-page';
import { requireLogin, requireSpaceLeave } from './shell/auth-gate';
export const routes: Routes = [
  // 登录页在后台外壳之外；其余页面都要先登录（外壳路由的 canActivateChild 是全站登录门禁）。
  // 登录页随入口一起加载、不拆分包：登录成功后整页载入目标地址（ADMIN-US-222），那次页面加载不会再取登录页；
  // 协作的离线外壳只缓存本次页面加载取过的资源，离线时缓存授权过期要打得开登录页（C01）
  { path: 'login', component: LoginPage },
  {
    path: '',
    canActivateChild: [requireLogin, requireSpaceLeave],
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/start-page') },
      { path: 'dashboard', loadComponent: () => import('./pages/dashboard-page') },
      {
        path: 'entities',
        loadComponent: () => import('./pages/entity-shell'),
        children: [{ path: ':namespace/:name', loadComponent: () => import('./pages/entity-list-page') }]
      },
      { path: 'search', loadComponent: () => import('./pages/search-page') },
      // 空间列表页与空间子树（ADMIN-US-237）：子树的段由协作包的路由清单生成，三端同一份；同一个页面按地址挂分区，
      // 不带段或段不在清单里时替换成第一段
      { path: 's', loadComponent: () => import('./pages/space-page') },
      {
        path: 's/:space',
        loadComponent: () => import('./pages/space-page'),
        children: [
          { path: '', children: [] },
          // 实体页（ADMIN-US-238）：与本机数据同一套实体壳与列表页，库由空间页的出口组件重新提供（空间库）
          {
            path: 'entities',
            loadComponent: () => import('./pages/entity-shell'),
            children: [{ path: ':namespace/:name', loadComponent: () => import('./pages/entity-list-page') }]
          },
          ...spaceRoutes
            .filter(route => route.section !== 'entities')
            .map(route => ({ path: route.path, children: [] })),
          { path: '**', children: [] }
        ]
      },
      // 旧地址重定向到最近空间或空间列表页（保留邀请片段）
      { path: 'collaboration', loadComponent: () => import('./pages/collaboration-redirect') },
      { path: 'backup', loadComponent: () => import('./pages/backup-page') }
    ]
  }
];
