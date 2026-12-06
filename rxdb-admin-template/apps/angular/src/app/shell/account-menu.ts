import { afterNextRender, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { mountAccount } from '@rxdb-admin-template/collaboration/auth';
import { appConfig } from '../app-config';
import { workbenchShell } from './workbench-shell';

/** 外壳顶栏右侧的全局账号菜单（只显示头像，D-26）：邮箱与登录状态、「此设备上的数据」（ADMIN-US-234）与退出账号；本机工作台库已下线，没有本机数据的入口（ADMIN-US-267）。 */
@Component({
  selector: 'app-account-menu',
  template: '<span #host></span>',
  host: { style: 'display: contents' }
})
export class AccountMenu {
  private readonly host = viewChild.required<ElementRef<HTMLSpanElement>>('host');
  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const dispose = mountAccount(this.host().nativeElement, {
        translate: (key, values) => workbenchShell.i18n.t(key, values),
        subscribeLanguage: listener => {
          const sub = workbenchShell.i18n.changes$.subscribe(listener);
          return () => sub.unsubscribe();
        },
        navigate: url => workbenchShell.navigate(url),
        currentUrl: () => `${window.location.pathname}${window.location.search}${window.location.hash}`,
        // 长期未推送提醒的阈值天数（ADMIN-US-234 AC#8）
        staleDays: appConfig.staleUnpushedDays,
        // 「此设备上的数据」（ADMIN-US-234）：工作台库的移除入口按需加载，不进首屏
        deviceData: {
          teamDatabase: () => import('../rxdb/team-database').then(module => module.createTeamDatabase)
        }
      });
      destroy.onDestroy(dispose);
    });
  }
}
