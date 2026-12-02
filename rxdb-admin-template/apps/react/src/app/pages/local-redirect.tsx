import { localDataPath } from '@rxdb-admin-template/collaboration/auth';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * 过渡重定向（ADMIN-US-237）：`/dashboard`、`/search`、`/backup` 在工作台的概览、搜索（ADMIN-US-247）与备份（ADMIN-US-268）
 * 交付之前到本机数据子树的同名页面，保留查询参数与片段。
 */
export default function LocalRedirect() {
  const location = useLocation();
  const pathname = localDataPath(location.pathname.replace(/^\/+/, ''));
  return <Navigate to={{ pathname, search: location.search, hash: location.hash }} replace />;
}
