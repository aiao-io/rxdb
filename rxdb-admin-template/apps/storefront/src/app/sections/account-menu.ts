import { useI18n } from '@aiao/rxdb-i18n-angular';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import type { LoginFailure } from '../data/session';
import type { LogoutLoss } from '../model/logout-guard';
import { Storefront } from '../storefront';

const failureKeys: Readonly<Record<LoginFailure, string>> = {
  invalid: 'login.error.invalid',
  email: 'login.error.email',
  limit: 'login.error.limit',
  unconfirmed: 'login.error.unconfirmed',
  offline: 'login.error.offline',
  failed: 'login.error.failed'
};

/**
 * 账号菜单（ADMIN-US-285）：没登录时是「登录」（邮箱验证码：发验证码、填验证码）；登录之后显示邮箱与「退出账号」。
 * 退出前有同步不上去的购物车修改、待提交的下单或取消时先确认，写明各有几项、退出将丢失（AC#9，ADMIN-US-286 AC#23）；
 * 购物车修改数不出来时写明没能确认它们是否都已同步。
 */
@Component({
  selector: 'app-account-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.account(); as account) {
      <div class="flex items-center gap-2" data-testid="account-menu">
        <span class="text-sm" data-testid="account-email">{{ t('header.signedInAs', { email: account.email }) }}</span>
        <button class="btn btn-sm" [disabled]="busy()" (click)="signOut()" data-testid="sign-out" type="button">
          {{ t('header.signOut') }}
        </button>
      </div>
    } @else if (store.phase() === 'ready') {
      <button
        class="btn btn-primary btn-sm"
        (click)="store.loginPrompt.set('open')"
        data-testid="sign-in"
        type="button"
      >
        {{ t('header.signIn') }}
      </button>
    }
    @if (store.loginPrompt() !== 'closed') {
      <div class="modal modal-open" role="presentation">
        <div class="modal-box" aria-labelledby="login-title" aria-modal="true" data-testid="login-dialog" role="dialog">
          <form class="flex flex-col gap-3" (submit)="submit($event)">
            <h2 class="text-lg font-semibold" id="login-title">{{ t('login.title') }}</h2>
            @if (store.loginPrompt() === 'add-to-cart') {
              <p class="alert alert-info" data-testid="login-for-cart" role="status">{{ t('catalog.signInToAdd') }}</p>
            }
            <p class="text-base-content/70 text-sm">{{ t('login.hint') }}</p>
            <label class="flex flex-col gap-1">
              <span>{{ t('login.email') }}</span>
              <span class="flex gap-2">
                <input
                  class="input w-full"
                  [value]="email()"
                  (input)="email.set(valueOf($event))"
                  autocomplete="email"
                  data-testid="login-email"
                  required
                  type="email"
                />
                <button
                  class="btn"
                  [disabled]="busy() || !email().trim()"
                  (click)="sendCode()"
                  data-testid="login-send"
                  type="button"
                >
                  {{ t('login.sendCode') }}
                </button>
              </span>
            </label>
            <label class="flex flex-col gap-1">
              <span>{{ t('login.code') }}</span>
              <input
                class="input w-full"
                [value]="code()"
                (input)="code.set(valueOf($event))"
                autocomplete="one-time-code"
                data-testid="login-code"
                inputmode="numeric"
                required
                type="text"
              />
            </label>
            @if (codeSent()) {
              <p class="text-success text-sm" role="status">{{ t('login.codeSent') }}</p>
            }
            @if (failure(); as reason) {
              <p class="text-error text-sm" data-testid="login-error" role="alert">{{ t(failureKey(reason)) }}</p>
            }
            <div class="modal-action">
              <button class="btn" (click)="close()" data-testid="login-close" type="button">
                {{ t('common.close') }}
              </button>
              <button class="btn btn-primary" [disabled]="busy()" data-testid="login-verify" type="submit">
                {{ t('login.verify') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
    @if (loss(); as items) {
      <div class="modal modal-open" role="presentation">
        <div
          class="modal-box"
          aria-labelledby="logout-title"
          aria-modal="true"
          data-testid="logout-dialog"
          role="alertdialog"
        >
          <h2 class="text-lg font-semibold" id="logout-title">{{ t('logout.title') }}</h2>
          <ul class="my-3 list-inside list-disc" data-testid="logout-loss">
            @if (items.cartChanges === null) {
              <li data-testid="logout-cart-unknown">{{ t('logout.cartUnknown') }}</li>
            } @else if (items.cartChanges) {
              <li data-testid="logout-cart">{{ t('logout.cartChanges', { count: items.cartChanges }) }}</li>
            }
            @if (items.checkouts) {
              <li data-testid="logout-checkouts">{{ t('logout.checkouts', { count: items.checkouts }) }}</li>
            }
            @if (items.cancels) {
              <li data-testid="logout-cancels">{{ t('logout.cancels', { count: items.cancels }) }}</li>
            }
          </ul>
          <p class="text-warning">{{ t('logout.lost') }}</p>
          <div class="modal-action">
            <button class="btn" (click)="loss.set(null)" data-testid="logout-cancel" type="button">
              {{ t('common.cancel') }}
            </button>
            <button
              class="btn btn-error"
              [disabled]="busy()"
              (click)="confirmSignOut()"
              data-testid="logout-confirm"
              type="button"
            >
              {{ t('logout.confirm') }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class AccountMenu {
  private readonly i18n = useI18n();
  readonly store = inject(Storefront);
  readonly t = this.i18n.t;
  readonly email = signal('');
  readonly code = signal('');
  readonly codeSent = signal(false);
  readonly failure = signal<LoginFailure | null>(null);
  readonly busy = signal(false);
  /** 退出确认框：会丢失的东西；不用确认或关着时为 null。 */
  readonly loss = signal<LogoutLoss | null>(null);
  readonly signedIn = computed(() => this.store.account() !== null);

  valueOf(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  failureKey(reason: LoginFailure): string {
    return failureKeys[reason];
  }

  close(): void {
    this.store.loginPrompt.set('closed');
    this.codeSent.set(false);
    this.code.set('');
    this.failure.set(null);
  }

  /** 发验证码到邮箱；已经拿到验证码的人可以直接填写、不必再发。 */
  async sendCode(): Promise<void> {
    await this.run(async () => {
      const failure = await this.store.sendCode(this.email().trim());
      this.failure.set(failure);
      this.codeSent.set(failure === null);
    });
  }

  /** 用验证码登录；登录成功之后整页重新载入。 */
  async submit(event: Event): Promise<void> {
    event.preventDefault();
    await this.run(async () => this.failure.set(await this.store.verify(this.email().trim(), this.code().trim())));
  }

  /** 点「退出账号」：在线时先自动同步一轮，有会丢失的东西就先确认。 */
  async signOut(): Promise<void> {
    this.busy.set(true);
    try {
      const loss = await this.store.logoutCheck();
      if (loss) {
        this.loss.set(loss);
        return;
      }
      await this.store.logout();
    } finally {
      this.busy.set(false);
    }
  }

  async confirmSignOut(): Promise<void> {
    this.busy.set(true);
    try {
      await this.store.logout();
      this.loss.set(null);
    } finally {
      this.busy.set(false);
    }
  }

  private async run(action: () => Promise<void>): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.failure.set(null);
    try {
      await action();
    } finally {
      this.busy.set(false);
    }
  }
}
