import { mountCollaboration, readAnonymousRecords, SpaceRouteBridge } from '@rxdb-admin-template/collaboration';
import { authSession, canLeaveSpace } from '@rxdb-admin-template/collaboration/auth';
import { useEffect, useRef, useState } from 'react';
import { useBlocker, useLocation, useNavigate } from 'react-router-dom';
import { collaborationLabels } from '../entities/collaboration-labels';
import { ENTITIES } from '../entities/workbench-entities';
import setupRxdb from '../rxdb/setup_rxdb';
import { createTeamDatabase } from '../rxdb/team-database';
import { loginUrl } from '../shell/auth-gate';
import { workbenchShell } from '../shell/workbench-shell';
import { renderTeamEditor } from './team-editor-renderer';

/**
 * 空间列表页 `/s` 与空间子树 `/s/:space/…`（ADMIN-US-237）：一个宿主挂协作界面，空间、分区与变更请求来自地址
 * （经协作包的路由桥）；子树里的段不在路由清单里时替换成第一段。
 */
export default function SpacePage() {
  const host = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  // 路由桥只用绝对地址导航，挂载时取一次 navigate 即可
  const [bridge] = useState(
    () => new SpaceRouteBridge(location.pathname, (path, replace) => void navigate(path, { replace }))
  );
  useEffect(() => bridge.follow(location.pathname), [bridge, location.pathname]);
  // 离开空间之前（换空间、去本机数据、后退）：编辑界面还有未保存的输入就拦下，留在原地（ADMIN-US-237 AC#8）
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
      renderEditor: renderTeamEditor,
      route: bridge
    });
  }, [bridge]);
  return <div ref={host} />;
}
