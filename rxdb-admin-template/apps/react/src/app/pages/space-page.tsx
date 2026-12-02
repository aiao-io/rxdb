import type { RxDB } from '@aiao/rxdb';
import { useI18n } from '@aiao/rxdb-i18n-react';
import { RxDBProvider } from '@aiao/rxdb-react';
import {
  defaultSyncWorkbench,
  mountCollaboration,
  readAnonymousRecords,
  SpaceRouteBridge
} from '@rxdb-admin-template/collaboration';
import { authSession, canLeaveSpace, spaceRouteOf } from '@rxdb-admin-template/collaboration/auth';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Outlet, useBlocker, useLocation, useNavigate } from 'react-router-dom';
import { collaborationLabels } from '../entities/collaboration-labels';
import { ENTITIES } from '../entities/workbench-entities';
import setupRxdb from '../rxdb/setup_rxdb';
import { createTeamDatabase } from '../rxdb/team-database';
import { loginUrl } from '../shell/auth-gate';
import { workbenchShell } from '../shell/workbench-shell';

/** 库实例的页面键：重新打开工作台库之后，实体页整体卸载再挂上，不留旧库的引用（ADMIN-US-237）。 */
const databaseKeys = new WeakMap<RxDB, number>();
let nextDatabaseKey = 0;
function keyOf(database: RxDB): number {
  let key = databaseKeys.get(database);
  if (key === undefined) {
    key = ++nextDatabaseKey;
    databaseKeys.set(database, key);
  }
  return key;
}

/**
 * 工作台布局（ADMIN-US-237，D-25 改写）：站点根下的工作台路由共用一个宿主挂协作界面，分区与变更请求来自地址（经协作包的
 * 路由桥）；段不在路由清单里或页面尚未交付时替换成第一段。挂载即进入部署里唯一的工作台。
 *
 * @remarks
 * 实体页（ADMIN-US-238）：协作界面只渲染上方的上下文区，下面的路由出口包在工作台库的 `RxDBProvider` 里，
 * 本机数据同一套实体壳与列表页读写工作台库。有编辑权但还没打开分支时（停在主干镜像上），出口整体停用并提示先新建或打开分支。
 */
export default function SpacePage() {
  const { t } = useI18n();
  const host = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  // 路由桥只用绝对地址导航，挂载时取一次 navigate 即可
  const [bridge] = useState(
    () => new SpaceRouteBridge(location.pathname, (path, replace) => void navigate(path, { replace }))
  );
  const [workbench] = useState(() => defaultSyncWorkbench());
  const subscribe = (listener: () => void) => workbench.subscribe(listener);
  const database = useSyncExternalStore(subscribe, () => workbench.spaceDatabase);
  const blocked = useSyncExternalStore(subscribe, () => workbench.access.can('edit') && !workbench.branchOpen);
  useEffect(() => bridge.follow(location.pathname), [bridge, location.pathname]);
  // 离开工作台之前（去本机数据、后退）与工作台里换页：编辑界面还有未保存的输入就拦下，留在原地（ADMIN-US-237 AC#8）
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      currentLocation.pathname !== nextLocation.pathname && !canLeaveSpace(nextLocation.pathname)
  );
  useEffect(() => {
    if (blocker.state === 'blocked') blocker.reset();
  }, [blocker]);
  useEffect(() => {
    if (!host.current) return;
    return mountCollaboration(host.current, {
      session: authSession(),
      signIn: () => workbenchShell.navigate(loginUrl(window.location.pathname)),
      translate: (key, values) => workbenchShell.i18n.t(key, values),
      subscribeLanguage: listener => {
        const sub = workbenchShell.i18n.changes$.subscribe(listener);
        return () => sub.unsubscribe();
      },
      importAnonymous: schema => readAnonymousRecords(setupRxdb(), ENTITIES, schema),
      labels: collaborationLabels,
      createTeamDatabase,
      route: bridge
    });
  }, [bridge]);
  const entities = spaceRouteOf(location.pathname).location.section === 'entities' && !!database;
  return (
    <div className='flex min-h-0 flex-1 flex-col' data-testid='space-page'>
      <div ref={host} />
      {entities && (
        <div className='flex min-h-0 flex-1 flex-col' data-testid='space-entities'>
          {blocked && (
            <p
              className='alert alert-warning alert-soft mx-4 mt-2 text-sm'
              role='status'
              data-testid='space-entity-blocked'
            >
              {t('space.entityBlocked')}
            </p>
          )}
          <div className='flex min-h-0 flex-1 flex-col' inert={blocked}>
            <RxDBProvider key={keyOf(database)} db={database}>
              <Outlet />
            </RxDBProvider>
          </div>
        </div>
      )}
    </div>
  );
}
