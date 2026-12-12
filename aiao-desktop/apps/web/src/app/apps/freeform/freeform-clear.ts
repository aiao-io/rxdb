import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, inject, input } from '@angular/core';

import { PopoverService } from '../../services/popover';
import { FocusTrap } from '../../shared/focus-trap';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-freeform-clear-panel',
  imports: [FocusTrap, Icon],
  host: { class: 'mac-dialog-popover' },
  template: `
    <div
      class="mac-dialog mac-alert"
      [attr.aria-label]="i18n.t('apps.freeform.clearBoard')"
      (keydown.escape)="popover.close(true, 'escape')"
      appFocusTrap
      aria-describedby="freeform-confirm-message"
      aria-modal="true"
      role="dialog"
    >
      <svg class="mac-alert-icon" appIcon="app-freeform"></svg>
      <h2 class="mac-dialog-title">{{ i18n.t('apps.freeform.clearBoardPrompt') }}</h2>
      <p class="mac-dialog-message" id="freeform-confirm-message">
        {{ i18n.t('apps.freeform.clearBoardBody', { count: count() }) }}
      </p>
      <div class="mac-dialog-actions">
        <button
          class="mac-dialog-button"
          (click)="popover.close(true, 'command')"
          data-autofocus
          tabindex="0"
          type="button"
        >
          {{ i18n.t('apps.freeform.cancel') }}
        </button>
        <button
          class="mac-dialog-button mac-dialog-button--destructive"
          (click)="confirm()"
          data-clear-confirm
          tabindex="0"
          type="button"
        >
          {{ i18n.t('apps.freeform.clear') }}
        </button>
      </div>
    </div>
  `
})
export class FreeformClearPanel {
  protected readonly i18n = useI18n();
  protected readonly popover = inject(PopoverService);
  readonly count = input.required<number>();
  readonly clear = input.required<() => void>();

  protected confirm(): void {
    this.popover.close(true);
    this.clear()();
  }
}
