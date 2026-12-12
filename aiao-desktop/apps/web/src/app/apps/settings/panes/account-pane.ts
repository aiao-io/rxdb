import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, inject, signal } from '@angular/core';

import { DesktopData } from '../../../data/desktop-data';
import { Icon } from '../../../shared/icon';
import { USER_PROFILE } from '../../../shared/user-profile';

interface AccountRow {
  readonly label: string;
  readonly value: string;
  readonly icon: string;
  readonly bg: string;
}

/**
 * 账户详情页（ADESK-US-131）：设置侧栏点头像进入，按 macOS 账户页布局——大头像与姓名在上，
 * 账户内容信息居中，页尾是 Sign Out。Sign Out 要再确认一次；确认后抹掉全部本地数据并刷新页面，
 * 失败时在页面上说明原因，可以重试。抹除范围与数据问题阻断界面一致（ADESK-US-106）。
 */
@Component({
  selector: 'app-account-pane',
  imports: [Icon],
  host: { style: 'display: contents' },
  template: `
    <div data-account-pane>
      <div style="display: flex; align-items: center; gap: 16px; padding: 6px 4px 22px">
        <img
          [src]="avatar"
          alt=""
          height="80"
          style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover"
          width="80"
        />
        <div>
          <div data-account-name style="font-size: 24px; font-weight: 600; letter-spacing: -0.02em">
            {{ name }}
          </div>
          <div style="font-size: 13px; color: var(--txt-2)">{{ i18n.t('settings.section.account') }}</div>
        </div>
      </div>

      <div class="st-label">{{ i18n.t('settings.account.heading') }}</div>
      <div class="st-group">
        @for (row of rows; track row.label) {
          <div class="st-item">
            <span
              class="bg"
              [style.background]="row.bg"
              style="
                width: 20px;
                height: 20px;
                border-radius: 5px;
                color: #fff;
                display: grid;
                place-items: center;
              "
              ><svg [appIcon]="row.icon" style="width: 13px; height: 13px"></svg
            ></span>
            <div class="lb" style="min-width: 0; flex: 1">{{ i18n.t(row.label) }}</div>
            <div class="rt" style="color: var(--txt-2)">{{ i18n.t(row.value) }}</div>
          </div>
        }
      </div>

      @if (failure()) {
        <p data-account-failure role="alert" style="margin: 12px 4px 0; color: var(--red); font-size: 12.5px">
          {{ i18n.t('settings.account.signOutError', { reason: i18n.t(failure()) }) }}
        </p>
      }
      @if (confirming()) {
        <p
          data-account-warning
          style="margin: 14px 4px 0; color: var(--red); font-size: 12.5px; font-weight: 500; line-height: 1.5"
        >
          {{ i18n.t('settings.account.signOutWarning') }}
        </p>
        <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 10px; padding: 0 4px">
          <button
            class="btn"
            [disabled]="signingOut()"
            (click)="cancel()"
            data-account-cancel
            tabindex="0"
            type="button"
          >
            {{ i18n.t('settings.account.cancel') }}
          </button>
          <button
            class="btn"
            [disabled]="signingOut()"
            (click)="signOut()"
            data-account-confirm
            style="background: var(--red); color: #fff"
            tabindex="0"
            type="button"
          >
            {{ signingOut() ? i18n.t('settings.account.signingOut') : i18n.t('settings.account.signOut') }}
          </button>
        </div>
      } @else {
        <div style="margin-top: 14px; padding: 0 4px">
          <button class="btn" (click)="ask()" data-account-signout style="color: var(--red)" tabindex="0" type="button">
            {{ i18n.t('settings.account.signOutAction') }}
          </button>
        </div>
      }
    </div>
  `
})
export class AccountPane {
  private readonly data = inject(DesktopData);
  protected readonly i18n = useI18n();
  protected readonly name = USER_PROFILE.name;
  protected readonly avatar = USER_PROFILE.avatar;
  protected readonly rows: readonly AccountRow[] = [
    { label: 'settings.account.security', value: 'settings.account.password', icon: 'g-lock', bg: '#8e8e93' },
    { label: 'settings.account.iCloud', value: 'shell.controlCentre.on', icon: 'g-cloud', bg: '#0a84ff' },
    { label: 'settings.account.devices', value: 'general.thisMac', icon: 'g-desktop', bg: '#8e8e93' }
  ];
  protected readonly confirming = signal(false);
  protected readonly signingOut = signal(false);
  protected readonly failure = signal('');

  protected ask(): void {
    this.failure.set('');
    this.confirming.set(true);
  }

  protected cancel(): void {
    this.confirming.set(false);
  }

  protected async signOut(): Promise<void> {
    if (this.signingOut()) return;
    this.signingOut.set(true);
    this.failure.set('');
    try {
      await this.data.eraseLocalData();
      location.reload();
    } catch (error) {
      this.failure.set(error instanceof Error ? error.message : String(error));
      this.signingOut.set(false);
      this.confirming.set(false);
    }
  }
}
