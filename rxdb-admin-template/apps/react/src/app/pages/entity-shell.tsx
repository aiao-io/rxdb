import { useI18n } from '@aiao/rxdb-i18n-react';
import { useRxDB } from '@aiao/rxdb-react';
import { parseSpacePath, spacePath } from '@rxdb-admin-template/collaboration/auth';
import { Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
import { visibleEntityEntries } from '../entities/entity-registry';

/**
 * 实体页的基地址（ADMIN-US-238）：本机数据是 `/entities`，空间子树里是 `/s/<空间标识>/entities`。
 * @param pathname - 当前地址
 * @returns 基地址（不带结尾斜杠）
 */
export function entityBase(pathname: string): string {
  const inSpace = parseSpacePath(pathname);
  return inSpace ? spacePath(inSpace.space, 'entities') : '/entities';
}

/**
 * 实体壳页（本机数据的 /entities 与空间子树的 /s/:space/entities）：右侧由 `:namespace/:name` 子路由渲染实体列表，
 * 无子路由时自动重定向到首个可见实体。导航入口在 AppLayout 的左侧栏，本页只负责重定向与列表出口
 * （US-526 AC#1 / #2 的导航闭环；空间里的实体来自空间库，ADMIN-US-238）。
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
    return <Navigate to={`${entityBase(location.pathname)}/${first.namespace}/${first.name}`} replace />;
  }

  return (
    <div className='page-host' data-testid='entity-shell'>
      <Outlet />
    </div>
  );
}
