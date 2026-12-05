import { useI18n } from '@aiao/rxdb-i18n-react';
import { useRxDB } from '@aiao/rxdb-react';
import { isLocalDataPath, localDataPath, workbenchPath } from '@rxdb-admin-template/collaboration/auth';
import { Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
import { visibleEntityEntries } from '../entities/entity-registry';

/**
 * 实体页的基地址（ADMIN-US-238）：工作台是 `/entities`，本机数据子树里是 `/local/entities`（ADMIN-US-237）。
 * @param pathname - 当前地址
 * @returns 基地址（不带结尾斜杠）
 */
export function entityBase(pathname: string): string {
  return isLocalDataPath(pathname) ? localDataPath('entities') : workbenchPath('entities');
}

/**
 * 实体壳页（工作台的 /entities 与本机数据的 /local/entities）：右侧由 `:namespace/:name` 子路由渲染实体列表，
 * 无子路由时自动重定向到首个可见实体。导航入口在 AppLayout 的左侧栏，本页只负责重定向与列表出口
 * （US-526 AC#1 / #2 的导航闭环；工作台的实体来自工作台库，ADMIN-US-238）。
 */
export default function EntityShell() {
  const { t } = useI18n();
  const rxdb = useRxDB();
  const location = useLocation();
  const entries = visibleEntityEntries(rxdb.config.entities);
  const { namespace, name } = useParams();

  if (namespace === undefined || name === undefined) {
    const first = entries[0];
    if (first === undefined) {
      return <div role='alert'>{t('entity.none')}</div>;
    }
    // 保留查询与片段：邀请链接的 `#join=…` 要一路带到「还不是成员」页（ADMIN-US-237 AC#6）
    return (
      <Navigate
        to={{
          pathname: `${entityBase(location.pathname)}/${first.namespace}/${first.name}`,
          search: location.search,
          hash: location.hash
        }}
        replace
      />
    );
  }

  return (
    <div className='page-host' data-testid='entity-shell'>
      <Outlet />
    </div>
  );
}
