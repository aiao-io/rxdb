import { mountWorkbenchUnreachable } from '@rxdb-admin-template/collaboration/auth';
import { useEffect, useRef } from 'react';
import { workbenchShell } from './workbench-shell';

interface PageModule {
  default: React.ComponentType;
}

/**
 * 工作台页面代码取不到时的说明页（ADMIN-US-237 AC#5）：离线时写明首次进入需要联网，联网时是载入失败并给出重试。
 * 只经 {@link orUnreachable} 出现，与 Angular、Vue 的同名组件对称。
 */
export function WorkbenchUnreachable() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current) return;
    return mountWorkbenchUnreachable(host.current, {
      translate: (key, values) => workbenchShell.i18n.t(key, values),
      subscribeLanguage: listener => {
        const sub = workbenchShell.i18n.changes$.subscribe(listener);
        return () => sub.unsubscribe();
      }
    });
  }, []);
  return <div ref={host} className='page-host' />;
}

/**
 * 工作台路由的懒加载（ADMIN-US-237 AC#5）：分包取不到时换成 {@link WorkbenchUnreachable}，不报错、不空白。离线外壳只缓存
 * 此设备打开过的页面代码，从没打开过工作台的设备离线时取不到工作台布局与实体页的分包。
 * @param load - 页面模块的动态导入
 * @returns 取不到时落到说明页的导入
 */
export function orUnreachable(load: () => Promise<PageModule>): () => Promise<PageModule> {
  return () => load().catch((): PageModule => ({ default: WorkbenchUnreachable }));
}
