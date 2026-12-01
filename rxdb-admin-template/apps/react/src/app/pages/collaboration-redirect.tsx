import { collaborationRedirect } from '@rxdb-admin-template/collaboration';
import { authSession } from '@rxdb-admin-template/collaboration/auth';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * 旧地址 `/collaboration`（ADMIN-US-237 AC#6）：去最近空间上次停留的页面，没有或已不可访问时去空间列表页；
 * 邀请片段带到空间列表页。替换当前地址，后退不回到旧地址。
 */
export default function CollaborationRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    let cancelled = false;
    void collaborationRedirect(authSession(), window.location.hash).then(path => {
      if (!cancelled) void navigate(path, { replace: true });
    });
    return () => {
      cancelled = true;
    };
  }, [navigate]);
  return null;
}
