import { mountShellLocation } from '@rxdb-admin-template/collaboration/auth';
import { useEffect, useRef } from 'react';
import { workbenchShell } from './workbench-shell';

/** 顶栏的位置标识（ADMIN-US-227）：「本机数据（未同步）」或空间名。 */
export function ShellLocation() {
  const host = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!host.current) return;
    return mountShellLocation(host.current, {
      translate: (key, values) => workbenchShell.i18n.t(key, values),
      subscribeLanguage: listener => {
        const sub = workbenchShell.i18n.changes$.subscribe(listener);
        return () => sub.unsubscribe();
      }
    });
  }, []);
  return <span ref={host} />;
}
