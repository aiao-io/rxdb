import { afterNextRender, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { mountLocalDataBanner } from '@rxdb-admin-template/collaboration/auth';
import { workbenchShell } from './workbench-shell';

/** 本机数据（未同步）子树顶部的常驻横幅（ADMIN-US-237）：写明不是工作台的数据，给出「回到工作台」。 */
@Component({
  selector: 'app-local-data-banner',
  template: '<div #host class="shrink-0"></div>',
  host: { style: 'display: contents' }
})
export class LocalDataBanner {
  private readonly host = viewChild.required<ElementRef<HTMLDivElement>>('host');
  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const dispose = mountLocalDataBanner(this.host().nativeElement, {
        translate: (key, values) => workbenchShell.i18n.t(key, values),
        subscribeLanguage: listener => {
          const sub = workbenchShell.i18n.changes$.subscribe(listener);
          return () => sub.unsubscribe();
        },
        navigate: url => workbenchShell.navigate(url)
      });
      destroy.onDestroy(dispose);
    });
  }
}
