import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, inject, input } from '@angular/core';

import { NATIVE_EXIT_HOST, type NativeExitIntent } from '../../services/native-exit';
import { PopoverService } from '../../services/popover';
import { Toast } from '../../services/toast';
import { FocusTrap } from '../../shared/focus-trap';

@Component({
  selector: 'app-native-uninstall-panel',
  imports: [FocusTrap],
  host: { class: 'mac-dialog-popover', style: '--mac-dialog-width: 440px' },
  template: `
    <div
      class="mac-dialog mac-dialog--sheet"
      [attr.aria-label]="i18n.t('apps.diskutil.uninstall')"
      appFocusTrap
      aria-modal="true"
      role="dialog"
    >
      <h2 class="mac-dialog-title">{{ i18n.t('apps.diskutil.uninstall') }}</h2>
      <p class="mac-dialog-message">{{ i18n.t('apps.diskutil.uninstallSteps') }}</p>
      <p class="mac-dialog-message">{{ i18n.t('apps.diskutil.uninstallKeepBody') }}</p>
      @if (workspacePath(); as path) {
        <p class="mac-dialog-message">
          {{ i18n.t('apps.diskutil.workspacePath') }} <b>{{ path }}</b>
        </p>
      }
      <p class="mac-dialog-message">{{ i18n.t('apps.diskutil.uninstallEraseBody') }}</p>
      <p class="mac-dialog-message">{{ i18n.t('apps.diskutil.uninstallBackupBody') }}</p>
      <div class="mac-dialog-actions">
        <button
          class="mac-dialog-button mac-dialog-button--destructive"
          (click)="requestExit('erase-workspace')"
          data-uninstall-erase
          tabindex="0"
          type="button"
        >
          {{ i18n.t('apps.diskutil.uninstallErase') }}
        </button>
        <button class="mac-dialog-button" (click)="popover.close()" data-autofocus tabindex="0" type="button">
          {{ i18n.t('apps.diskutil.cancel') }}
        </button>
        <button
          class="mac-dialog-button mac-dialog-button--primary"
          (click)="requestExit('retain-workspace')"
          data-uninstall-keep
          tabindex="0"
          type="button"
        >
          {{ i18n.t('apps.diskutil.uninstallKeep') }}
        </button>
      </div>
    </div>
  `
})
export class NativeUninstallPanel {
  private readonly exit = inject(NATIVE_EXIT_HOST);
  private readonly toast = inject(Toast);
  protected readonly i18n = useI18n();
  protected readonly popover = inject(PopoverService);
  readonly workspacePath = input<string | null>(null);

  protected async requestExit(intent: NativeExitIntent): Promise<void> {
    this.popover.close(true);
    try {
      await this.exit.request(intent);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      this.toast.show(this.i18n.t('shell.toast.unableToClose', { reason }));
    }
  }
}
