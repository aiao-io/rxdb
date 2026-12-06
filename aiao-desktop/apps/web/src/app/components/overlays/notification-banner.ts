import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, DestroyRef, computed, effect, inject } from '@angular/core';
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  createToaster
} from '@ui-sdk/angular/toast';

import { AppNotifications, MAX_BANNERS } from '../../services/app-notifications';
import { appDisplayName } from '../../services/desktop-app-name';
import { Icon } from '../../shared/icon';

/** 横幅自动消失的时长（毫秒）：5 秒，指针悬停期间暂停计时。 */
export const BANNER_AUTO_DISMISS_MS = 5_000;

/**
 * 通知横幅栈（[BANNER]）：顶部右侧堆叠的应用通知横幅，最新的在最上，每个 5 秒自动消失（指针悬停暂停），
 * 点横幅打开来源应用，× 只关横幅不碰通知中心里的条目。专注模式（勿扰）开启时新通知不再入队。
 */
@Component({
  selector: 'app-notification-banner-stack',
  imports: [Icon, Toast, ToastAction, ToastClose, ToastDescription, ToastRegion, ToastTitle],
  template: `
    <div class="nb-region" #region="uiToastRegion" [maxVisible]="maxBanners" [toaster]="toaster" expanded uiToastRegion>
      @for (item of region.state().toasts; track item.toast.id) {
        @if (byId().get(item.toast.id); as banner) {
          <div class="nb" [attr.data-banner-id]="banner.id" [uiToast]="item.toast" data-nb-banner>
            <button
              class="nb-x"
              [attr.aria-label]="i18n.t('shell.notificationCentre.dismissBanner', { app: appName(banner.app) })"
              tabindex="0"
              type="button"
              uiToastClose
            >
              ×
            </button>
            <button
              class="nb-main"
              [attr.aria-label]="
                i18n.t('shell.notificationCentre.openNote', { app: appName(banner.app), title: banner.title })
              "
              tabindex="0"
              type="button"
              uiToastAction
            >
              <svg class="nb-icon" [appIcon]="banner.app.icon"></svg>
              <span class="nb-txt">
                <span class="nb-app" data-nb-app>{{ appName(banner.app) }}</span>
                <b data-nb-title uiToastTitle>{{ banner.title }}</b>
                <span class="nb-body" data-nb-body uiToastDescription>{{ banner.body }}</span>
              </span>
            </button>
          </div>
        }
      }
    </div>
  `,
  styles: `
    .nb-region {
      position: fixed;
      inset: calc(var(--mb-bottom) + 10px) 10px auto auto;
      z-index: 980;
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin: 0;
      padding: 0;
      border: 0;
      background: transparent;
      pointer-events: none;
      overflow: visible;
    }
    .nb {
      pointer-events: auto;
      width: 344px;
      display: flex;
      align-items: flex-start;
      gap: 6px;
      padding: 10px 12px;
      border: 0.5px solid var(--glass-dock-edge);
      border-radius: 16px;
      background: color-mix(in srgb, var(--win-2) 92%, transparent);
      color: var(--txt);
      box-shadow: 0 12px 32px -8px rgba(0, 0, 0, 0.35);
      -webkit-backdrop-filter: blur(30px) saturate(1.6);
      backdrop-filter: blur(30px) saturate(1.6);
      animation: nb-in 0.24s cubic-bezier(0.22, 1, 0.36, 1);
    }
    @keyframes nb-in {
      from {
        opacity: 0;
        transform: translateX(28px);
      }
      to {
        opacity: 1;
        transform: none;
      }
    }
    .nb-main {
      order: -1;
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 0;
      border: none;
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .nb-x {
      flex: none;
      width: 20px;
      height: 20px;
      border: none;
      border-radius: 50%;
      background: transparent;
      color: var(--txt-2);
      font-size: 14px;
      line-height: 1;
      cursor: pointer;
    }
    .nb-x:hover {
      background: var(--fill);
    }
    .nb-icon {
      width: 36px;
      height: 36px;
      flex: none;
    }
    .nb-txt {
      min-width: 0;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 1px;
    }
    .nb-app {
      font-size: 11px;
      font-weight: 600;
      color: var(--txt-2);
    }
    .nb-title {
      font-size: 12.5px;
      font-weight: 600;
    }
    .nb-body {
      font-size: 12px;
      color: var(--txt-2);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .nb-main:focus-visible,
    .nb-x:focus-visible {
      outline: 2px solid var(--blue);
      outline-offset: 1px;
    }
  `
})
export class NotificationBanner {
  private readonly notes = inject(AppNotifications);
  protected readonly i18n = useI18n();
  protected readonly appName = appDisplayName.bind(null, this.i18n);
  protected readonly maxBanners = MAX_BANNERS;
  protected readonly toaster = createToaster({ duration: BANNER_AUTO_DISMISS_MS });
  protected readonly byId = computed(() => new Map(this.notes.banners().map(banner => [banner.id, banner])));

  constructor() {
    effect(() => {
      const banners = this.byId();
      const shown = new Set(this.toaster.toasts().map(toast => toast.id));
      for (const id of shown) {
        if (!banners.has(id)) this.toaster.dismiss(id);
      }
      for (const banner of [...banners.values()].reverse()) {
        if (shown.has(banner.id)) continue;
        this.toaster({
          id: banner.id,
          title: banner.title,
          description: banner.body,
          action: { label: banner.title, onAction: () => this.notes.bannerOpen(banner.id) },
          onDismiss: ({ reason }) => {
            if (reason !== 'imperative') this.notes.dismissBanner(banner.id);
          }
        });
      }
    });
    inject(DestroyRef).onDestroy(() => this.toaster.dismiss());
  }
}
