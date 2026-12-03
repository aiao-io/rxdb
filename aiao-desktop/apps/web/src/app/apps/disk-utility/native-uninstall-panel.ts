import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, inject, input } from '@angular/core';

import { NATIVE_EXIT_HOST, type NativeExitIntent } from '../../services/native-exit';
import { PopoverService } from '../../services/popover';
import { Toast } from '../../services/toast';
import { FocusTrap } from '../../shared/focus-trap';

@Component({
  selector: 'app-native-uninstall-panel',
  imports: [FocusTrap],
  host: { class: 'pop' },
  styles: `
    :host {
      box-sizing: border-box;
      width: min(440px, calc(100vw - 24px));
      padding: 16px;
    }
    h2 {
      font-size: 15px;
      margin-block: 0 10px;
    }
    p {
      font-size: 12px;
      overflow-wrap: anywhere;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 16px;
    }
  `,
  template: `
    <div [attr.aria-label]="i18n.t('apps.diskutil.uninstall')" appFocusTrap aria-modal="true" role="dialog">
      <h2>{{ i18n.t('apps.diskutil.uninstall') }}</h2>
      <p>{{ i18n.t('apps.diskutil.uninstallSteps') }}</p>
      <p>{{ i18n.t('apps.diskutil.uninstallKeepBody') }}</p>
      @if (workspacePath(); as path) {
        <p>
          {{ i18n.t('apps.diskutil.workspacePath') }} <b>{{ path }}</b>
        </p>
      }
      <p>{{ i18n.t('apps.diskutil.uninstallEraseBody') }}</p>
      <p>{{ i18n.t('apps.diskutil.uninstallBackupBody') }}</p>
      <div class="actions">
        <button class="btn pri" (click)="requestExit('retain-workspace')" data-uninstall-keep type="button">
          {{ i18n.t('apps.diskutil.uninstallKeep') }}
        </button>
        <button class="btn" (click)="requestExit('erase-workspace')" data-uninstall-erase type="button">
          {{ i18n.t('apps.diskutil.uninstallErase') }}
        </button>
        <button class="btn" (click)="popover.close()" type="button">{{ i18n.t('apps.diskutil.cancel') }}</button>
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
