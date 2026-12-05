import { legacyWorkbenchPath } from '@rxdb-admin-template/collaboration/auth';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * 旧地址的重定向（ADMIN-US-237 AC#6）：`/collaboration`、`/s` 与 `/s/:空间` 到站点根，`/s/:空间/<段>` 到工作台的同名段；
 * 保留查询参数与邀请片段，替换当前地址，后退不回到旧地址。
 */
export default function LegacyRedirect() {
  const location = useLocation();
  const pathname = legacyWorkbenchPath(location.pathname) ?? '/';
  return <Navigate to={{ pathname, search: location.search, hash: location.hash }} replace />;
}
