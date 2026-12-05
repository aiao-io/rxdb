import { Component, inject, input } from '@angular/core';

import { useI18n } from '@aiao/rxdb-i18n-angular';

import { PopoverService } from '../../services/popover';
import { FocusTrap } from '../../shared/focus-trap';
import { Icon } from '../../shared/icon';

/**
 * 删除提醒的确认弹层：macOS 式的小对话框，Esc 或 Cancel 关闭，Delete 才执行删除。
 * 草稿行走「丢弃草稿」，库里的行才需要确认。
 */
@Component({
  selector: 'app-reminder-delete-panel',
  imports: [FocusTrap, Icon],
  host: { class: 'mac-dialog-popover' },
  template: `
    <div
      class="mac-dialog mac-alert"
      [attr.aria-label]="i18n.t('apps.reminders.deleteReminder')"
      (keydown.escape)="popover.close(true, 'escape')"
      appFocusTrap
      aria-describedby="reminder-confirm-message"
      aria-modal="true"
      role="dialog"
    >
      <svg class="mac-alert-icon" appIcon="app-reminders"></svg>
      <h2 class="mac-dialog-title">
        {{ draft() ? i18n.t('apps.reminders.discardThisReminder') : i18n.t('apps.reminders.deleteThisReminder') }}
      </h2>
      <p class="mac-dialog-message" id="reminder-confirm-message">
        @if (draft()) {
          {{ i18n.t('apps.reminders.draftNotSaved', { name: title() }) }}
        } @else {
          {{ i18n.t('apps.reminders.willBeDeleted', { name: title(), folder: folder() }) }}
        }
      </p>
      <div class="mac-dialog-actions">
        <button
          class="mac-dialog-button"
          (click)="popover.close(true, 'command')"
          data-autofocus
          data-rdel-cancel
          tabindex="0"
          type="button"
        >
          {{ i18n.t('apps.reminders.cancel') }}
        </button>
        <button
          class="mac-dialog-button mac-dialog-button--destructive"
          (click)="confirmDelete()"
          data-rdel-confirm
          tabindex="0"
          type="button"
        >
          {{ i18n.t('apps.reminders.delete') }}
        </button>
      </div>
    </div>
  `
})
export class ReminderDeletePanel {
  protected readonly popover = inject(PopoverService);
  protected readonly i18n = useI18n();
  /** 提醒标题，确认文案里原样展示。 */
  readonly title = input.required<string>();
  /** 所属列表名（或 Today 兜底）。 */
  readonly folder = input('Today');
  /** 待删除的是草稿行：文案用「丢弃」。 */
  readonly draft = input(false);
  /** 确认后执行删除的回调。 */
  readonly remove = input.required<() => void>();

  protected confirmDelete(): void {
    this.popover.close(true);
    this.remove()();
  }
}
