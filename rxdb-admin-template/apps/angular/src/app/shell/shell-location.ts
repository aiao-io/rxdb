import { afterNextRender, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { authSession, mountShellLocation } from '@rxdb-admin-template/collaboration/auth';
import { workbenchShell } from './workbench-shell';

/** 顶栏的位置标识（ADMIN-US-227）：「本机数据（未同步）」或空间名；它也是空间切换器的开关（ADMIN-US-237）。 */
@Component({
  selector: 'app-shell-location',
  template: '<span #host></span>',
  host: { style: 'display: contents' }
})
export class ShellLocation {
  private readonly host = viewChild.required<ElementRef<HTMLSpanElement>>('host');
  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const dispose = mountShellLocation(this.host().nativeElement, {
        translate: (key, values) => workbenchShell.i18n.t(key, values),
        subscribeLanguage: listener => {
          const sub = workbenchShell.i18n.changes$.subscribe(listener);
          return () => sub.unsubscribe();
        },
        navigate: path => workbenchShell.navigate(path),
        session: authSession()
      });
      destroy.onDestroy(dispose);
    });
  }
}
