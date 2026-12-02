import { afterNextRender, Component, DestroyRef, ElementRef, inject, viewChild, type Type } from '@angular/core';
import type { DefaultExport } from '@angular/router';
import { mountWorkbenchUnreachable } from '@rxdb-admin-template/collaboration/auth';
import { workbenchShell } from './workbench-shell';

/**
 * 工作台页面代码取不到时的说明页（ADMIN-US-237 AC#5）：离线时写明首次进入需要联网，联网时是载入失败并给出重试。
 * 只经 {@link orUnreachable} 出现，与 React、Vue 的同名组件对称。
 */
@Component({
  selector: 'app-workbench-unreachable',
  template: '<div #host class="page-host"></div>',
  host: { style: 'display: contents' }
})
export class WorkbenchUnreachable {
  private readonly host = viewChild.required<ElementRef<HTMLDivElement>>('host');
  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const dispose = mountWorkbenchUnreachable(this.host().nativeElement, {
        translate: (key, values) => workbenchShell.i18n.t(key, values),
        subscribeLanguage: listener => {
          const sub = workbenchShell.i18n.changes$.subscribe(listener);
          return () => sub.unsubscribe();
        }
      });
      destroy.onDestroy(dispose);
    });
  }
}

/**
 * 工作台路由的懒加载（ADMIN-US-237 AC#5）：分包取不到时换成 {@link WorkbenchUnreachable}，不报错、不空白。离线外壳只缓存
 * 此设备打开过的页面代码，从没打开过工作台的设备离线时取不到工作台布局与实体页的分包。
 * @param load - 页面模块的动态导入
 * @returns 取不到时落到说明页的导入
 */
export function orUnreachable(
  load: () => Promise<DefaultExport<Type<unknown>>>
): () => Promise<DefaultExport<Type<unknown>>> {
  return () => load().catch(() => ({ default: WorkbenchUnreachable }));
}
