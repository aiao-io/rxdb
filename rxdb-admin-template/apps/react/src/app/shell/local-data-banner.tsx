import { mountLocalDataBanner } from '@rxdb-admin-template/collaboration/auth';
import { useEffect, useRef } from 'react';
import { workbenchShell } from './workbench-shell';

/** 本机数据（未同步）子树顶部的常驻横幅（ADMIN-US-237）：写明不是工作台的数据，给出「回到工作台」。 */
export function LocalDataBanner() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current) return;
    return mountLocalDataBanner(host.current, {
      translate: (key, values) => workbenchShell.i18n.t(key, values),
      subscribeLanguage: listener => {
        const sub = workbenchShell.i18n.changes$.subscribe(listener);
        return () => sub.unsubscribe();
      },
      navigate: url => workbenchShell.navigate(url)
    });
  }, []);
  return <div ref={host} className='shrink-0' />;
}
