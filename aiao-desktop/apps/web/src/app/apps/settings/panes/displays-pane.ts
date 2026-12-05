import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, inject } from '@angular/core';

import { SystemSettingsStore } from '../../../services/system-settings';
import { SystemState } from '../../../services/system-state';
import { Icon } from '../../../shared/icon';
import { Slider } from '../../../shared/slider';
import { ToggleSwitch } from '../toggle-switch';

/** 显示器：亮度、自动亮度与 True Tone 写回系统设置并持久化；色彩文件与 Night Shift 是静态信息。 */
@Component({
  selector: 'app-displays-pane',
  imports: [Icon, Slider, ToggleSwitch],
  host: { style: 'display: contents' },
  template: `
    <div class="st-label">{{ i18n.t('settings.displays.builtIn') }}</div>
    <div class="st-group">
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.displays.brightness') }}</div>
        <div class="rt">
          <svg appIcon="g-sun"></svg>
          <app-slider
            [label]="i18n.t('settings.displays.brightness')"
            [value]="system.brightness()"
            (valueChange)="system.setBrightness($event)"
            data-slider="sbri"
            style="max-width: 220px"
          />
        </div>
      </div>
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.displays.autoBrightness') }}</div>
        <div class="rt">
          <button
            [(appSwitch)]="settings.autoBrightness"
            [attr.aria-label]="i18n.t('settings.displays.autoBrightness')"
            data-k="autob"
            type="button"
          ></button>
        </div>
      </div>
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.displays.trueTone') }}</div>
        <div class="rt">
          <button
            [(appSwitch)]="settings.trueTone"
            [attr.aria-label]="i18n.t('settings.displays.trueTone')"
            data-k="tt"
            type="button"
          ></button>
        </div>
      </div>
    </div>
    <div class="st-label">{{ i18n.t('settings.displays.colour') }}</div>
    <div class="st-group">
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.displays.colourProfile') }}</div>
        <div class="rt">
          <span style="font-size: 12px; color: var(--txt-2)">{{ i18n.t('settings.displays.profileXdr') }}</span>
        </div>
      </div>
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.displays.nightShift') }}</div>
        <div class="rt">
          <span style="font-size: 12px; color: var(--txt-2)">{{ i18n.t('shell.controlCentre.off') }}</span>
        </div>
      </div>
    </div>
  `
})
export class DisplaysPane {
  protected readonly i18n = useI18n();
  protected readonly system = inject(SystemState);
  protected readonly settings = inject(SystemSettingsStore);
}
