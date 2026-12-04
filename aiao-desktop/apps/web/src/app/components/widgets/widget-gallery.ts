import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, ViewEncapsulation, inject } from '@angular/core';

import { DESKTOP_WIDGET_DEFS, DesktopWidgetId, DesktopWidgets } from '../../services/desktop-widgets';
import { desktopIconImage } from '../../shared/icon';

/**
 * 「编辑小组件」的小组件库：桌面底部居中的玻璃面板，列出注册表里的每个小组件。
 * 已添加的显示「已添加」并禁用；「完成」退出编辑模式。内联渲染在桌面层，不走弹出层。
 * 图标直接绑 `data-icon` 与图片变量（不用 Icon 指令：必填输入在 host binding 里读取，JIT 单测环境会 NG0950）。
 */
@Component({
  selector: 'app-widget-gallery',
  template: `
    <div class="wg-gallery" role="group" [attr.aria-label]="i18n.t('shell.desktop.editWidgets')">
      @for (def of defs; track def.id) {
        <div class="wg-card">
          <svg [attr.data-icon]="def.icon" [style.--desktop-icon-image]="imageOf(def.icon)"></svg>
          <div class="wg-name">{{ i18n.t(def.labelKey) }}</div>
          <button class="btn wg-add" type="button" [disabled]="added(def.id)" (click)="add(def.id)">
            @if (added(def.id)) {
              {{ i18n.t('shell.widgets.added') }}
            } @else {
              {{ i18n.t('shell.widgets.add') }}
            }
          </button>
        </div>
      }
      <button class="btn wg-done" type="button" (click)="stop()">{{ i18n.t('apps.about.done') }}</button>
    </div>
  `,
  encapsulation: ViewEncapsulation.None
})
export class WidgetGallery {
  protected readonly widgets = inject(DesktopWidgets);
  protected readonly i18n = useI18n();
  protected readonly defs = DESKTOP_WIDGET_DEFS;

  protected added(id: DesktopWidgetId): boolean {
    return this.widgets.ids().includes(id);
  }

  protected imageOf(icon: string): string {
    return desktopIconImage(icon);
  }

  protected add(id: DesktopWidgetId): void {
    this.widgets.add(id);
  }

  protected stop(): void {
    this.widgets.stopEditing();
  }
}
