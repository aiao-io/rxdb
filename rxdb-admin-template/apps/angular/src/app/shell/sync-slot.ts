import { afterNextRender, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { mountSyncSlot } from '@rxdb-admin-template/collaboration/auth';
import { workbenchShell } from './workbench-shell';

/** 顶栏同步组的宿主（ADMIN-US-227）：在某个空间时才动态挂上同步组，排在账号菜单之前。 */
@Component({
  selector: 'app-sync-slot',
  template: '<span #host></span>',
  host: { style: 'display: contents' }
})
export class SyncSlot {
  private readonly host = viewChild.required<ElementRef<HTMLSpanElement>>('host');
  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const dispose = mountSyncSlot(this.host().nativeElement, {
        translate: (key, values) => workbenchShell.i18n.t(key, values),
        subscribeLanguage: listener => {
          const sub = workbenchShell.i18n.changes$.subscribe(listener);
          return () => sub.unsubscribe();
        },
        mobile: workbenchShell.isMobile,
        navigate: path => workbenchShell.navigate(path)
      });
      destroy.onDestroy(dispose);
    });
  }
}
