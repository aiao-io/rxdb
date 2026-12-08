import { Component, output } from '@angular/core';

import { useI18n } from '@aiao/rxdb-i18n-angular';

import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOpenChange,
  AlertDialogTitle
} from '@ui-sdk/angular/alert-dialog';

import { Icon } from '../shared/icon';

/** 清倒废纸篓前的不可逆操作确认。 */
@Component({
  selector: 'app-empty-trash-dialog',
  imports: [AlertDialog, AlertDialogClose, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, Icon],
  template: `
    <div
      class="mac-dialog-backdrop mac-dialog-backdrop--screen"
      (beforeOpenChange)="finish($event)"
      defaultOpen
      uiAlertDialog
    >
      <div class="mac-dialog mac-alert" [initialFocus]="cancel" inline uiAlertDialogContent>
        <svg class="mac-alert-icon" appIcon="app-trash-full"></svg>
        <h2 class="mac-dialog-title" uiAlertDialogTitle>{{ i18n.t('shell.dock.emptyTrashTitle') }}</h2>
        <p class="mac-dialog-message" uiAlertDialogDescription>
          {{ i18n.t('shell.dock.emptyTrashBody') }}
        </p>
        <div class="mac-dialog-actions">
          <button class="mac-dialog-button" #cancel tabindex="0" type="button" uiAlertDialogClose>
            {{ i18n.t('shell.dataProblem.cancel') }}
          </button>
          <button
            class="mac-dialog-button mac-dialog-button--destructive"
            tabindex="0"
            type="button"
            uiAlertDialogClose
            value="confirm"
          >
            {{ i18n.t('shell.dock.emptyTrash') }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: `
    :host {
      --mac-dialog-layer: 2000;
    }
  `
})
export class EmptyTrashDialog {
  protected readonly i18n = useI18n();
  readonly finished = output<boolean>();

  protected finish(event: AlertDialogOpenChange): void {
    this.finished.emit(event.returnValue === 'confirm');
  }
}
