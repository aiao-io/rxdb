import type { EntityType } from '@aiao/rxdb';
import type { MenuNode } from '@aiao/rxdb-admin';
import { AdminLayout, AdminShellProvider } from '@aiao/rxdb-admin-react';
import { I18nProvider, useI18n } from '@aiao/rxdb-i18n-react';
import { RxDBProvider, useCount, useRxDB } from '@aiao/rxdb-react';
import {
  authSession,
  closeSpaceTabs,
  parseSpacePath,
  sameSpace,
  shellLocation,
  SpaceLocations
} from '@rxdb-admin-template/collaboration/auth';
import { prepareOfflineShell } from '@rxdb-admin-template/collaboration/offline-shell';
import { Database } from 'lucide-react';
import { Suspense, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Outlet, useLocation, useNavigate, useNavigation } from 'react-router-dom';
import { findWorkbenchEntity, visibleEntityEntries, type WorkbenchEntityEntry } from './entities/entity-registry';
import setup_rxdb from './rxdb/setup_rxdb';
import { AccountMenu } from './shell/account-menu';
import { loginUrl } from './shell/auth-gate';
import { createRecordSearchSource } from './shell/record-search';
import { ShellLocation } from './shell/shell-location';
import { SyncSlot } from './shell/sync-slot';
import { buildSpaceMenu, buildWorkbenchMenu, entryOfMenuId } from './shell/workbench-menu';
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
  // 空间子树里侧栏换成空间菜单（ADMIN-US-237）；成员页等按位置信号里的权限决定
  const here = useSyncExternalStore(shellLocation.subscribe.bind(shellLocation), () => shellLocation.value);
  const inSpace = parseSpacePath(location.pathname);
  const permissions = inSpace && here.kind === 'space' && sameSpace(here, inSpace.space) ? here.permissions : [];
  const menu: MenuNode<ReactNode>[] =
    inSpace ? buildSpaceMenu(inSpace.space, permissions, t) : buildWorkbenchMenu(rxdb.config.entities, t);
  const entries = useMemo(() => visibleEntityEntries(rxdb.config.entities), [rxdb]);

  // 命令面板的记录搜索查的是本机数据库：空间子树里不登记，免得跳转离开空间（空间内搜索归 ADMIN-US-247）
  const spaceRoute = !!inSpace;
  useEffect(() => {
    if (spaceRoute) return;
    return workbenchShell.palette.registerSource(createRecordSearchSource(rxdb, url => void navigate(url), t));
  }, [rxdb, navigate, t, locale, spaceRoute]);

  // 离线外壳（ADMIN-US-237 AC#10）：工作台库连上之后把已加载的资源交给离线外壳缓存，本机数据的页面离线也打得开。
  // 只含它的轻量子入口，不把协作代码带进首屏
  useEffect(() => {
    const adapter = rxdb.config.sync.local?.adapter;
    if (!adapter) return;
    void rxdb
      .connect(adapter)
      .then(() => prepareOfflineShell())
      .catch((error: unknown) => console.error('离线外壳准备失败', error));
  }, [rxdb]);

  // 上次位置（ADMIN-US-237）：每次停留都记下，切换器与旧地址按它回到原页面
  useEffect(() => {
    const user = authSession().user;
    if (user) new SpaceLocations(window.localStorage, user.id).visit(location.pathname);
  }, [location.pathname]);

  // 退出账号或会话失效：带着当前地址回到登录页。会话换成了另一个账号（别的页面登录了别人）：本页的工作台库还是原账号的，
  // 重新载入，换到那个账号自己的库（ADMIN-US-222）
  useEffect(() => {
    const session = authSession();
    let previous = session.user?.id ?? null;
    const follow = () => {
      // 退出或换成另一个账号：关掉空间地址的页签（页签栏按设备共用，ADMIN-US-237 AC#9）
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
      url={`${location.pathname}${location.search}`}
      navigating={navigation.state !== 'idle'}
      brandIcon={<Database size={16} />}
      headerStart={<ShellLocation />}
      headerEnd={
        <>
          <SyncSlot />
          <AccountMenu />
        </>
      }
      renderMenuExtra={node => {
        const entry = entryOfMenuId(entries, node.id);
        return entry ? <EntityCountBadge entry={entry} /> : null;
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
