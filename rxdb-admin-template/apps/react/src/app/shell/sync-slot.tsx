import { mountSyncSlot } from '@rxdb-admin-template/collaboration/auth';
import { useEffect, useRef } from 'react';
import { workbenchShell } from './workbench-shell';

/** 顶栏同步组的宿主（ADMIN-US-227）：在某个空间时才动态挂上同步组，排在账号菜单之前。 */
export function SyncSlot() {
  const host = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!host.current) return;
    return mountSyncSlot(host.current, {
      translate: (key, values) => workbenchShell.i18n.t(key, values),
      subscribeLanguage: listener => {
        const sub = workbenchShell.i18n.changes$.subscribe(listener);
        return () => sub.unsubscribe();
      },
      mobile: workbenchShell.isMobile,
      navigate: path => workbenchShell.navigate(path)
    });
  }, []);
  return <span ref={host} />;
}
