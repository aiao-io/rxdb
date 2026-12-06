import type { MenuNode } from '@aiao/rxdb-admin';
import { AdminLayout, AdminShellProvider, useAdminStore } from '@aiao/rxdb-admin-react';
import { I18nProvider, useI18n } from '@aiao/rxdb-i18n-react';
import {
  authSession,
  closeSpaceTabs,
  followSessionAccount,
  locationGrants,
  shellLocation
} from '@rxdb-admin-template/collaboration/auth';
import { ArrowLeft, Database, Settings, SlidersHorizontal } from 'lucide-react';
import { Suspense, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Outlet, useLocation, useNavigate, useNavigation } from 'react-router-dom';
import { AccountMenu } from './shell/account-menu';
import { loginUrl } from './shell/auth-gate';
import { PushableBadge } from './shell/pushable-badge';
import { SyncSlot } from './shell/sync-slot';
import { buildSpaceMenu, pushableBadgeOf } from './shell/workbench-menu';
import { workbenchShell } from './shell/workbench-shell';

/**
 * 外壳布局：菜单、当前地址、导航状态交给 AdminLayout，路由出口作为内容区。
 *
 * @remarks
 * 本机工作台库已下线（ADMIN-US-267）：外壳根上不再创建、打开或注入本机库，侧栏只有工作台的菜单，命令面板的数据记录来源由工作台布局
 * 登记（ADMIN-US-247），换号判定与本页持有的账号比对（{@link followSessionAccount}），不再读本机库的身份。
 */
function AppLayout() {
  const { t } = useI18n();
  const location = useLocation();
  const navigation = useNavigation();
  const navigate = useNavigate();
  // 侧栏（ADMIN-US-237）：工作台的菜单按位置信号里的授权快照查功能权限表（ADMIN-US-242），命令面板读同一份菜单
  const here = useSyncExternalStore(shellLocation.subscribe.bind(shellLocation), () => shellLocation.value);
  const menu = useMemo<MenuNode<ReactNode>[]>(() => buildSpaceMenu(locationGrants(here), t), [here, t]);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const { showSidebar } = useAdminStore(workbenchShell.layout);
  const settings = menu.find(node => node.id === 'space-settings')?.children ?? [];
  const navigationMenu =
    settingsOpen ? settings : menu.filter(node => node.id !== 'space-settings' && node.id !== 'space-search');
  const back = (
    <button
      type='button'
      className='workbench-sidebar-action btn btn-ghost btn-sm'
      aria-label={t('shell.backToMenu')}
      title={t('shell.backToMenu')}
      data-testid='workbench-settings-back'
      onClick={() => setSettingsOpen(false)}
    >
      <ArrowLeft size={16} aria-hidden='true' />
      <span className='admin-menu-label'>{t('shell.backToMenu')}</span>
    </button>
  );
  const settingsAction =
    settingsOpen ?
      <button
        type='button'
        className='workbench-sidebar-action btn btn-ghost btn-sm'
        aria-label={t('prefs.title')}
        title={t('prefs.title')}
        data-testid='workbench-preferences'
        onClick={() => workbenchShell.ui.setPreferencesOpen(true)}
      >
        <SlidersHorizontal size={16} aria-hidden='true' />
        <span className='admin-menu-label'>{t('prefs.title')}</span>
      </button>
    : <button
        type='button'
        className='workbench-sidebar-action btn btn-ghost btn-sm'
        aria-label={t('shell.settings')}
        title={t('shell.settings')}
        data-testid='workbench-settings'
        onClick={() => setSettingsOpen(true)}
      >
        <Settings size={16} aria-hidden='true' />
        <span className='admin-menu-label'>{t('shell.settings')}</span>
      </button>;

  // 退出账号或会话失效：带着当前地址回到登录页。会话换成了另一个账号（别的页面登录了别人）：本页的工作台副本还是原账号的，
  // 重新载入，换到那个账号自己的副本（ADMIN-US-222 AC#4）
  useEffect(
    () =>
      followSessionAccount(authSession(), {
        closeTabs: () => closeSpaceTabs(workbenchShell.tabs),
        signedOut: () =>
          void navigate(loginUrl(`${window.location.pathname}${window.location.search}${window.location.hash}`)),
        switched: () => window.location.reload()
      }),
    [navigate]
  );

  return (
    <AdminLayout
      menu={menu}
      navigationMenu={navigationMenu}
      hiddenHeaderWidgets={['preferences']}
      sidebarStart={settingsOpen ? back : undefined}
      sidebarEnd={
        <div className='workbench-sidebar-account'>
          <AccountMenu sidebar />
          {settingsAction}
        </div>
      }
      url={`${location.pathname}${location.search}`}
      navigating={navigation.state !== 'idle'}
      brandIcon={<Database size={16} />}
      headerEnd={
        <>
          <SyncSlot />
          {/* 通知铃铛（ADMIN-US-265）：槽位按位置信号只在工作台的页面上挂 */}
          <SyncSlot part='bell' />
          {!showSidebar && (
            <>
              {settingsOpen && back}
              {settingsAction}
              <AccountMenu />
            </>
          )}
        </>
      }
      // 底部状态栏（ADMIN-US-249 候选阶段 D）：左侧分支芯片，右侧状态标识与上次检查时间
      statusBarStart={<SyncSlot part='branch' />}
      statusBarEnd={<SyncSlot part='status' />}
      renderMenuExtra={node => {
        // 工作台菜单（ADMIN-US-231）：「我的修改」入口与「数据」组各实体上的未推送条数；「用量与配额」入口上的接近上限标记（ADMIN-US-248）
        const pushable = pushableBadgeOf(node.id);
        return pushable ? <PushableBadge entity={pushable.entity} usage={pushable.usage} /> : null;
      }}
    >
      <Suspense
        fallback={
          <div
            className='flex h-full items-center justify-center'
            data-testid='loading-fallback'
            aria-label={t('app.loading')}
          >
            <span className='loading loading-spinner loading-lg'></span>
          </div>
        }
      >
        <Outlet />
      </Suspense>
    </AdminLayout>
  );
}

export default function App() {
  return (
    <I18nProvider value={workbenchShell.i18n}>
      <AdminShellProvider shell={workbenchShell}>
        <AppLayout />
      </AdminShellProvider>
    </I18nProvider>
  );
}
