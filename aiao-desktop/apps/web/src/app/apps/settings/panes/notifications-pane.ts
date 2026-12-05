import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, computed, inject, signal } from '@angular/core';

import { Preferences } from '../../../data/preferences';
import { ToggleSwitch } from '../toggle-switch';

/** 免打扰开关的偏好键：与通知系统共用（开启时横幅静音但仍进通知中心）。 */
export const FOCUS_DND_KEY = 'focus:dnd';
/** 通知横幅开关的偏好键：通知系统据此决定是否弹横幅。 */
export const NOTIFICATION_BANNERS_KEY = 'notifications:banners';

const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';

/**
 * 通知：免打扰与横幅开关。值直接存偏好表（键与通知系统共用），
 * 开关状态以偏好表为准——别的标签页改了这里也会跟着变。
 */
@Component({
  selector: 'app-notifications-pane',
  imports: [ToggleSwitch],
  host: { style: 'display: contents' },
  template: `
    @if (saveFailed()) {
      <p role="alert">{{ i18n.t('settings.saveFailed') }}</p>
    }
    <div class="st-label">{{ i18n.t('shell.controlCentre.focus') }}</div>
    <div class="st-group">
      <div class="st-item">
        <div class="lb" style="min-width: 0; flex: 1">
          {{ i18n.t('settings.notifications.dnd') }}
          <div class="hint">{{ i18n.t('settings.notifications.dndHint') }}</div>
        </div>
        <div class="rt">
          <button
            [appSwitch]="dnd()"
            [attr.aria-label]="i18n.t('settings.notifications.dnd')"
            (appSwitchChange)="setDnd($event)"
            data-k="dnd"
            type="button"
          ></button>
        </div>
      </div>
    </div>
    <div class="st-label">{{ i18n.t('settings.section.notifications') }}</div>
    <div class="st-group">
      <div class="st-item">
        <div class="lb" style="min-width: 0; flex: 1">
          {{ i18n.t('settings.notifications.banners') }}
          <div class="hint">{{ i18n.t('settings.notifications.bannersHint') }}</div>
        </div>
        <div class="rt">
          <button
            [appSwitch]="banners()"
            [attr.aria-label]="i18n.t('settings.notifications.banners')"
            (appSwitchChange)="setBanners($event)"
            data-k="banners"
            type="button"
          ></button>
        </div>
      </div>
    </div>
  `
})
export class NotificationsPane {
  private readonly preferences = inject(Preferences);

  protected readonly i18n = useI18n();
  protected readonly saveFailed = signal(false);

  /** 免打扰状态；库里还没有这个键时默认关闭。 */
  protected readonly dnd = computed(() => this.preferences.get(FOCUS_DND_KEY, isBoolean) ?? false);
  /** 横幅开关；库里还没有这个键时默认开启。 */
  protected readonly banners = computed(() => this.preferences.get(NOTIFICATION_BANNERS_KEY, isBoolean) ?? true);

  protected setDnd(on: boolean): void {
    void this.save(FOCUS_DND_KEY, on);
  }

  protected setBanners(on: boolean): void {
    void this.save(NOTIFICATION_BANNERS_KEY, on);
  }

  private async save(key: string, on: boolean): Promise<void> {
    try {
      await this.preferences.set(key, on);
      this.saveFailed.set(false);
    } catch {
      this.saveFailed.set(true);
    }
  }
}
