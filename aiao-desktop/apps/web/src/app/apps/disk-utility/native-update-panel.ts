import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, inject, signal } from '@angular/core';

import { NATIVE_EXIT_HOST } from '../../services/native-exit';
import { NATIVE_UPDATE_HOST, type NativeUpdateCheck, type SavedNativeInstaller } from '../../services/native-update';
import { PopoverService } from '../../services/popover';
import { Toast } from '../../services/toast';
import { FocusTrap } from '../../shared/focus-trap';

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

@Component({
  selector: 'app-native-update-panel',
  imports: [FocusTrap],
  host: { class: 'mac-dialog-popover', style: '--mac-dialog-width: 440px' },
  styles: `
    dl {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 5px 12px;
    }
    dl,
    p {
      font-size: 12px;
      overflow-wrap: anywhere;
    }
    dd {
      margin-inline-start: 0;
    }
  `,
  template: `
    <div
      class="mac-dialog mac-dialog--sheet"
      [attr.aria-label]="i18n.t('apps.diskutil.update')"
      appFocusTrap
      aria-modal="true"
      role="dialog"
    >
      <h2 class="mac-dialog-title">{{ i18n.t('apps.diskutil.update') }}</h2>
      @let info = result();
      @let offer = info?.status;
      @let installer = saved();
      @if (info) {
        <dl>
          <dt>{{ i18n.t('apps.diskutil.updateCurrent') }}</dt>
          <dd>{{ info.currentVersion }}</dd>
          @if (offer?.state === 'available') {
            <dt>{{ i18n.t('apps.diskutil.updateTarget') }}</dt>
            <dd>{{ offer.version }}</dd>
          }
          @if (info.source) {
            <dt>{{ i18n.t('apps.diskutil.updateSource') }}</dt>
            <dd>{{ info.source }}</dd>
          }
          @if (offer?.state === 'available') {
            <dt>{{ i18n.t('apps.diskutil.updateInstaller') }}</dt>
            <dd>{{ offer.installer }}</dd>
          }
        </dl>
      }
      <div role="status">
        @if (working() === 'check') {
          <p>{{ i18n.t('apps.diskutil.updateChecking') }}</p>
        } @else if (working() === 'save') {
          <p>{{ i18n.t('apps.diskutil.updateVerifying') }}</p>
        } @else if (installer) {
          <p>{{ i18n.t('apps.diskutil.updateVerified', { path: installer.path }) }}</p>
          @if (installer.path.toLowerCase().endsWith('.dmg')) {
            <p>{{ i18n.t('apps.diskutil.updateMacCopy') }}</p>
          }
          <p>
            <code>SHA-256 {{ installer.sha256 }}</code>
          </p>
        } @else if (offer?.state === 'available') {
          <p>{{ i18n.t('apps.diskutil.updateAwaitingVerification') }}</p>
        } @else if (offer?.state === 'up-to-date') {
          <p>{{ i18n.t('apps.diskutil.updateCurrentIsLatest') }}</p>
        } @else if (offer?.state === 'unconfigured') {
          <p>{{ i18n.t('apps.diskutil.updateUnconfigured') }}</p>
        }
      </div>
      @if (error(); as reason) {
        <p role="alert">{{ reason }}</p>
      }
      <div class="mac-dialog-actions">
        @if (installer) {
          <button class="mac-dialog-button mac-dialog-button--primary" (click)="quit()" tabindex="0" type="button">
            {{ i18n.t('apps.diskutil.updateQuit') }}
          </button>
        } @else if (offer?.state === 'available') {
          <button
            class="mac-dialog-button mac-dialog-button--primary"
            [disabled]="!!working()"
            (click)="save(offer.id)"
            tabindex="0"
            type="button"
          >
            {{ i18n.t('apps.diskutil.updateDownload') }}
          </button>
        }
        @if (
          !working() &&
          (!offer ||
            offer.state === 'failed' ||
            offer.state === 'up-to-date' ||
            (offer.state === 'available' && error()))
        ) {
          <button class="mac-dialog-button" (click)="check()" tabindex="0" type="button">
            {{ i18n.t('apps.diskutil.updateCheckAgain') }}
          </button>
        }
        <button class="mac-dialog-button" (click)="popover.close()" tabindex="0" type="button">
          {{ i18n.t('apps.diskutil.cancel') }}
        </button>
      </div>
    </div>
  `
})
export class NativeUpdatePanel {
  private readonly host = inject(NATIVE_UPDATE_HOST);
  private readonly exit = inject(NATIVE_EXIT_HOST);
  private readonly toast = inject(Toast);
  protected readonly i18n = useI18n();
  protected readonly popover = inject(PopoverService);
  protected readonly result = signal<NativeUpdateCheck | null>(null);
  protected readonly saved = signal<SavedNativeInstaller | null>(null);
  protected readonly error = signal('');
  protected readonly working = signal<'check' | 'save' | null>(null);

  constructor() {
    void this.check();
  }

  protected async check(): Promise<void> {
    this.working.set('check');
    this.result.set(null);
    this.error.set('');
    try {
      const result = await this.host.check();
      this.result.set(result);
      if (result.status.state === 'failed') this.error.set(result.status.reason);
    } catch (error) {
      this.error.set(errorMessage(error));
    } finally {
      this.working.set(null);
    }
  }

  protected async save(id: number): Promise<void> {
    this.working.set('save');
    this.error.set('');
    try {
      this.saved.set(await this.host.save(id));
    } catch (error) {
      this.error.set(errorMessage(error));
    } finally {
      this.working.set(null);
    }
  }

  protected async quit(): Promise<void> {
    this.popover.close(true);
    try {
      await this.exit.request('quit');
    } catch (error) {
      this.toast.show(this.i18n.t('shell.toast.unableToClose', { reason: errorMessage(error) }));
    }
  }
}
