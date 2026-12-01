import { canLeaveSpace, spaceRoutes } from '@rxdb-admin-template/collaboration/auth';
import { ref } from 'vue';
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import LoginPage from './pages/login-page.vue';
import { requireLogin } from './shell/auth-gate';
export const navigating = ref(false);
export const routes: RouteRecordRaw[] = [
  // 登录页在后台外壳之外（App.vue 单独渲染）；其余页面都要先登录（beforeEach 是全站登录门禁）。
  // 登录页随入口一起加载、不拆分包：登录成功后整页载入目标地址（ADMIN-US-222），那次页面加载不会再取登录页；
  // 协作的离线外壳只缓存本次页面加载取过的资源，离线时缓存授权过期要打得开登录页（C01）
  { path: '/login', component: LoginPage },
  { path: '/', component: () => import('./pages/start-page.vue') },
  { path: '/dashboard', component: () => import('./pages/dashboard-page.vue') },
  {
    path: '/entities',
    component: () => import('./pages/entity-shell.vue'),
    children: [{ path: ':namespace/:name', component: () => import('./pages/entity-list-page.vue') }]
  },
  { path: '/search', component: () => import('./pages/search-page.vue') },
  // 空间列表页与空间子树（ADMIN-US-237）：子树的段由协作包的路由清单生成，三端同一份；同一个页面按地址挂分区，
  // 不带段或段不在清单里时替换成第一段
  { path: '/s', component: () => import('./pages/space-page.vue') },
  {
    path: '/s/:space',
    component: () => import('./pages/space-page.vue'),
    children: [
      { path: '', component: { render: () => null } },
      // 实体页（ADMIN-US-238）：与本机数据同一套实体壳与列表页，库由空间页的出口组件提供（空间库）
      {
        path: 'entities',
        component: () => import('./pages/entity-shell.vue'),
        children: [{ path: ':namespace/:name', component: () => import('./pages/entity-list-page.vue') }]
      },
      ...spaceRoutes
        .filter(route => route.section !== 'entities')
        .map(route => ({ path: route.path, component: { render: () => null } })),
      { path: ':rest(.*)*', component: { render: () => null } }
    ]
  },
  // 旧地址重定向到最近空间或空间列表页（保留邀请片段）
  { path: '/collaboration', component: () => import('./pages/collaboration-redirect.vue') },
  { path: '/backup', component: () => import('./pages/backup-page.vue') }
];
export const router = createRouter({ history: createWebHistory(import.meta.env.BASE_URL), routes });
router.beforeEach(to => {
  // 离开空间之前（换空间、去本机数据、后退）：编辑界面还有未保存的输入就拦下，留在原地（ADMIN-US-237 AC#8）
  if (!canLeaveSpace(to.fullPath)) return false;
  navigating.value = true;
  return requireLogin(to);
});
router.afterEach(() => {
  navigating.value = false;
});
router.onError(() => {
  navigating.value = false;
});
