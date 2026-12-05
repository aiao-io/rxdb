import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component } from '@angular/core';

import { Icon } from '../../../shared/icon';

/** 隐私与安全：每个权限一行（静态信息），图标色块各有各的颜色。 */
@Component({
  selector: 'app-privacy-pane',
  imports: [Icon],
  host: { style: 'display: contents' },
  template: `
    <div class="st-group">
      @for (item of items; track item[0]) {
        <div class="st-item">
          <span
            class="bg"
            [style.background]="item[2]"
            style="width: 20px; height: 20px; border-radius: 5px; color: #fff; display: grid; place-items: center"
            ><svg [appIcon]="item[1]" style="width: 13px; height: 13px"></svg
          ></span>
          <div class="lb" style="min-width: 0; flex: 1">{{ i18n.t(item[0]) }}</div>
        </div>
      }
    </div>
    <div class="st-group">
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.privacy.allowAppsFrom') }}</div>
        <div class="rt">
          <span style="font-size: 12px; color: var(--txt-2)">{{ i18n.t('settings.privacy.allowedSources') }}</span>
        </div>
      </div>
    </div>
  `
})
export class PrivacyPane {
  protected readonly i18n = useI18n();
  protected readonly items = [
    ['settings.privacy.locationServices', 'g-network', '#0a84ff'],
    ['settings.privacy.contacts', 'g-hand', '#ff9f0a'],
    ['settings.privacy.calendars', 'g-clock-a', '#ff375f'],
    ['settings.privacy.photos', 'g-gallery', '#bf5af2'],
    ['settings.privacy.camera', 'g-display', '#8e8e93'],
    ['settings.privacy.microphone', 'g-vol-hi', '#ff375f'],
    ['settings.privacy.recording', 'g-display', '#8e8e93'],
    ['settings.privacy.fullDiskAccess', 'g-hd', '#8e8e93'],
    ['settings.privacy.fileVault', 'g-lock', '#30d158']
  ] as const;
}
