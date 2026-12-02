import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { localDataPath } from '@rxdb-admin-template/collaboration/auth';

/** 本机数据（未同步）的开始页 `/local`（ADMIN-US-237）：首次操作前提供录入与恢复入口，避免空的本机库提前初始化。 */
@Component({
  selector: 'app-start-page',
  imports: [RouterLink],
  template: ` <div class="page-host items-center justify-center gap-5 overflow-auto p-6">
    <h2 class="text-xl font-semibold">{{ t('start.title') }}</h2>
    <p class="max-w-md text-center text-sm">{{ t('start.description') }}</p>
    <div class="flex flex-wrap justify-center gap-3">
      <a class="btn btn-primary" [routerLink]="entitiesPath">{{ t('start.open') }}</a>
      <a class="btn btn-outline" [routerLink]="backupPath">{{ t('start.restore') }}</a>
    </div>
    <p class="max-w-md text-center text-sm opacity-70">{{ t('start.warning') }}</p>
  </div>`
})
export default class StartPage {
  readonly t = useI18n().t;
  readonly entitiesPath = localDataPath('entities');
  readonly backupPath = localDataPath('backup');
}
