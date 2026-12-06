import type { EntityType } from '@aiao/rxdb';
import type { MenuNode } from '@aiao/rxdb-admin';
import { AdminLayout, AdminShellProvider, useAdminStore } from '@aiao/rxdb-admin-react';
import { I18nProvider, useI18n } from '@aiao/rxdb-i18n-react';
import { RxDBProvider, useCount, useRxDB } from '@aiao/rxdb-react';
import {
  authSession,
  closeSpaceTabs,
  isLocalDataPath,
  locationGrants,
  opensLocalLibraryOnEntry,
  shellLocation
} from '@rxdb-admin-template/collaboration/auth';
import { prepareOfflineShell } from '@rxdb-admin-template/collaboration/offline-shell';
import { ArrowLeft, Database, Settings, SlidersHorizontal } from 'lucide-react';
import { Suspense, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Outlet, useLocation, useNavigate, useNavigation } from 'react-router-dom';
import { findWorkbenchEntity, visibleEntityEntries, type WorkbenchEntityEntry } from './entities/entity-registry';
import setup_rxdb from './rxdb/setup_rxdb';
import { AccountMenu } from './shell/account-menu';
import { loginUrl } from './shell/auth-gate';
import { PushableBadge } from './shell/pushable-badge';
import { createRecordSearchSource } from './shell/record-search';
import { SyncSlot } from './shell/sync-slot';
import { buildLocalMenu, buildSpaceMenu, entryOfMenuId, pushableBadgeOf } from './shell/workbench-menu';
import { workbenchShell } from './shell/workbench-shell';

const db = setup_rxdb();

/**
 * 实体计数徽标：只在本地适配器已连接后挂载查询——查询会触发自动连接，
 * 在空库恢复流程（/backup 先恢复后连接）里提前查询会破坏恢复前置。
 */
function EntityCountBadge({ entry }: { entry: WorkbenchEntityEntry }) {
  const rxdb = useRxDB();
  const [connected, setConnected] = useState(false);
  useEffect(() => {
    const subscription = rxdb.adapterConnected$('sqlite-wasm').subscribe(setConnected);
    return () => subscription.unsubscribe();
  }, [rxdb]);
  if (!connected) return null;
  return <CountValue entry={entry} />;
}

function CountValue({ entry }: { entry: WorkbenchEntityEntry }) {
  const rxdb = useRxDB();
  // 导航条目即来自同一实体注册表，构造上必然命中
  const cls = findWorkbenchEntity(rxdb.config.entities, entry.namespace, entry.name) as EntityType;
  const count = useCount(cls, { where: { combinator: 'and', rules: [] } });
  return <span className='badge badge-ghost badge-xs'>{count.value ?? 0}</span>;
}

/** 外壳布局：菜单、当前地址、导航状态交给 AdminLayout，路由出口作为内容区。 */
function AppLayout() {
  const { t, locale } = useI18n();
  const rxdb = useRxDB();
  const location = useLocation();
  const navigation = useNavigation();
  const navigate = useNavigate();
  // 侧栏（ADMIN-US-237）：本机数据子树里是本机数据的菜单，其余是工作台的菜单；工作台的菜单按位置信号里的授权快照查功能权限表
  // （ADMIN-US-242），命令面板读同一份菜单
  const here = useSyncExternalStore(shellLocation.subscribe.bind(shellLocation), () => shellLocation.value);
  const local = isLocalDataPath(location.pathname);
  const menu: MenuNode<ReactNode>[] =
    local ? buildLocalMenu(rxdb.config.entities, t) : buildSpaceMenu(locationGrants(here), t);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { showSidebar } = useAdminStore(workbenchShell.layout);
  const settings = menu.find(node => node.id === (local ? 'data' : 'space-settings'))?.children ?? [];
  const navigationMenu = settingsOpen ? settings.filter(node => node.id !== 'search') : menu.flatMap(node => {
    if (['space-settings', 'space-search'].includes(node.id) || (local && node.id === 'data')) return [];
    return [node];
  });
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
  const settingsButton = (
    <button
      type='button'
      className='workbench-sidebar-action btn btn-ghost btn-sm'
      aria-label={t('shell.settings')}
      title={t('shell.settings')}
      data-testid='workbench-settings'
      onClick={() => setSettingsOpen(true)}
    >
      <Settings size={16} aria-hidden='true' />
      <span className='admin-menu-label'>{t('shell.settings')}</span>
    </button>
  );
  const preferencesButton = (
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
  );
  const entries = useMemo(() => visibleEntityEntries(rxdb.config.entities), [rxdb]);

  // 命令面板的记录搜索查的是本机数据库：只在本机数据子树里登记（工作台的搜索归 ADMIN-US-247）
  useEffect(() => {
    if (!local) return;
    return workbenchShell.palette.registerSource(createRecordSearchSource(rxdb, url => void navigate(url), t));
  }, [rxdb, navigate, t, locale, local]);

  // 离线外壳（ADMIN-US-237 AC#10）：本机数据子树里，本机数据的库连上之后把已加载的资源交给离线外壳缓存，本机数据的页面
  // 离线也打得开（工作台路由由协作界面在工作台库打开之后准备）。只含它的轻量子入口，不把协作代码带进首屏
  // 备份页除外：它的恢复只支持还没连接的空库，外壳抢先连上会让恢复被拒（{@link opensLocalLibraryOnEntry}）
  const opensLocalLibrary = opensLocalLibraryOnEntry(location.pathname);
  useEffect(() => {
    const adapter = rxdb.config.sync.local?.adapter;
    if (!adapter || !opensLocalLibrary) return;
    void rxdb
      .connect(adapter)
      .then(() => prepareOfflineShell())
      .catch((error: unknown) => console.error('离线外壳准备失败', error));
  }, [rxdb, opensLocalLibrary]);

  // 退出账号或会话失效：带着当前地址回到登录页。会话换成了另一个账号（别的页面登录了别人）：本页的工作台库还是原账号的，
  // 重新载入，换到那个账号自己的库（ADMIN-US-222）
  useEffect(() => {
    const session = authSession();
    let previous = session.user?.id ?? null;
    const follow = () => {
      // 退出或换成另一个账号：关掉工作台地址的页签（页签栏按设备共用，ADMIN-US-237 AC#9）
      const next = session.user?.id ?? null;
      if (previous && next !== previous) closeSpaceTabs(workbenchShell.tabs);
      previous = next;
      if (!session.user)
        void navigate(loginUrl(`${window.location.pathname}${window.location.search}${window.location.hash}`));
      else if (session.user.id !== rxdb.config.identity?.subject) window.location.reload();
    };
    session.addEventListener('identity', follow);
    return () => session.removeEventListener('identity', follow);
  }, [navigate, rxdb]);

  return (
    <AdminLayout
      menu={menu}
      navigationMenu={navigationMenu}
      sidebarStart={settingsOpen ? back : undefined}
      sidebarEnd={
        <div className='workbench-sidebar-account'>
          <AccountMenu sidebar />
          {settingsOpen ? preferencesButton : settingsButton}
        </div>
      }
      url={`${location.pathname}${location.search}`}
      navigating={navigation.state !== 'idle'}
      brandIcon={<Database size={16} />}
      headerEnd={
        <>
          {/* 本机数据（未同步）的页面上没有同步组（ADMIN-US-237 AC#3、AC#12）；内核仍留在工作台，回执与通知照收 */}
          {!local && <SyncSlot />}
          {/* 通知铃铛（ADMIN-US-265）：槽位按位置信号只在工作台的页面上挂 */}
          <SyncSlot part='bell' />
          {!showSidebar && (
            <>
              <AccountMenu />
              {settingsOpen ? <>{back}{preferencesButton}</> : settingsButton}
            </>
          )}
        </>
      }
      // 底部状态栏（ADMIN-US-249 候选阶段 D）：左侧分支芯片，右侧状态标识与上次检查时间；本机数据子树里没有
      statusBarStart={local ? undefined : <SyncSlot part='branch' />}
      statusBarEnd={local ? undefined : <SyncSlot part='status' />}
      renderMenuExtra={node => {
        const entry = entryOfMenuId(entries, node.id);
        if (entry) return <EntityCountBadge entry={entry} />;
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
    <RxDBProvider db={db}>
      <I18nProvider value={workbenchShell.i18n}>
        <AdminShellProvider shell={workbenchShell}>
          <AppLayout />
        </AdminShellProvider>
      </I18nProvider>
    </RxDBProvider>
  );
}
