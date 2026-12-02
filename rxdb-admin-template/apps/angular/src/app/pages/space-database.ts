import { RxDB } from '@aiao/rxdb';
import { useI18n } from '@aiao/rxdb-i18n-angular';
import { DEFAULT_DIALOG_CONFIG, Dialog, DialogConfig } from '@angular/cdk/dialog';
import { Component, forwardRef, inject, input } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * 工作台里实体页的出口（ADMIN-US-238）：在自己的元素注入器里重新提供 `RxDB`（工作台库）与 `Dialog`，
 * 出口里的实体壳与列表页、以及列表打开的详情对话框读写的都是工作台库（V1 验证过的做法：对话框内容的注入器以 `Dialog` 服务
 * 所在的注入器为父，不重新提供时读到根注入器里的本机库）。工作台布局按库实例重建它，重新打开工作台库后不留旧库的引用；
 * `/local` 子树不经过它，读写外壳根上的本机库。有编辑权但还没打开分支时，出口整体停用并提示先新建或打开分支。
 */
@Component({
  selector: 'app-space-database',
  host: { style: 'display: contents' },
  imports: [RouterOutlet],
  providers: [
    { provide: RxDB, useFactory: () => inject(forwardRef(() => SpaceDatabase)).database() },
    Dialog,
    // 浏览器后退时不自动关掉实体页的表单对话框：由工作台的离开拦截（ADMIN-US-237 AC#8、ADMIN-US-238 AC#4）决定放不放行，
    // 否则对话框先关、未保存的输入随之作废，拦截看到的已经是「没有未保存的输入」
    // 提供的默认配置整个替换 CDK 的默认值（不合并）：从 DialogConfig 的默认值出发只改这一项，role、焦点与背景都保持原样
    { provide: DEFAULT_DIALOG_CONFIG, useValue: Object.assign(new DialogConfig(), { closeOnNavigation: false }) }
  ],
  template: `<div class="flex min-h-0 flex-1 flex-col" data-testid="space-entities">
    @if (blocked()) {
      <p class="alert alert-warning alert-soft mx-4 mt-2 text-sm" data-testid="space-entity-blocked" role="status">
        {{ t('space.entityBlocked') }}
      </p>
    }
    <div class="flex min-h-0 flex-1 flex-col" [attr.inert]="blocked() ? '' : null">
      <router-outlet />
    </div>
  </div>`
})
export class SpaceDatabase {
  /** 工作台的本机库。 */
  readonly database = input.required<RxDB>();
  /** 有编辑权但还没打开分支（停在主干镜像上）。 */
  readonly blocked = input(false);
  readonly t = useI18n().t;
}
