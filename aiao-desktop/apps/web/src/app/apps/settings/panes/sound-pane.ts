import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, computed, inject } from '@angular/core';

import type { SETTINGS_EN } from '../../../i18n/settings-catalog';
import { PopoverService } from '../../../services/popover';
import { ALERT_SOUNDS, AlertSoundKey, SystemSettingsStore } from '../../../services/system-settings';
import { SystemState } from '../../../services/system-state';
import { Icon } from '../../../shared/icon';
import { Slider } from '../../../shared/slider';
import { ToggleSwitch } from '../toggle-switch';

/** 声音：输出音量、静音、提示音选择与界面音效开关都写回系统设置并持久化。 */
@Component({
  selector: 'app-sound-pane',
  imports: [Icon, Slider, ToggleSwitch],
  host: { style: 'display: contents' },
  template: `
    <div class="st-label">{{ i18n.t('settings.sound.outputAndInput') }}</div>
    <div class="st-group">
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.sound.outputVolume') }}</div>
        <div class="rt">
          <svg appIcon="g-vol-lo"></svg>
          <app-slider
            [label]="i18n.t('settings.sound.outputVolume')"
            [value]="system.volume()"
            (valueChange)="system.setVolume($event)"
            data-slider="svol"
            style="max-width: 220px"
          />
          <svg appIcon="g-vol-hi"></svg>
        </div>
      </div>
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.sound.mute') }}</div>
        <div class="rt">
          <button
            [(appSwitch)]="system.muted"
            [attr.aria-label]="i18n.t('settings.sound.mute')"
            data-k="mute"
            type="button"
          ></button>
        </div>
      </div>
    </div>
    <div class="st-label">{{ i18n.t('settings.sound.effects') }}</div>
    <div class="st-group">
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.sound.alert') }}</div>
        <div class="rt">
          <button class="btn" #sound (click)="pickAlertSound(sound)" data-pick="alertSound">
            {{ alertLabel() }} <svg appIcon="g-chev-d"></svg>
          </button>
        </div>
      </div>
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.sound.uiSounds') }}</div>
        <div class="rt">
          <button
            [(appSwitch)]="settings.uiSounds"
            [attr.aria-label]="i18n.t('settings.sound.uiSoundsLabel')"
            data-k="ui"
            type="button"
          ></button>
        </div>
      </div>
    </div>
    <div class="st-label">{{ i18n.t('settings.sound.outputDevice') }}</div>
    <div class="st-group">
      <div class="st-item">
        <div class="lb" style="min-width: 0; flex: 1">
          {{ i18n.t('settings.sound.speakers') }}
          <div class="hint">{{ i18n.t('settings.sound.builtInSpeakers') }}</div>
        </div>
        <div class="rt" style="color: var(--blue)"><svg appIcon="g-check"></svg></div>
      </div>
      <div class="st-item">
        <div class="lb" style="min-width: 0; flex: 1">
          AirPods Pro
          <div class="hint">{{ i18n.t('settings.section.bluetooth') }}</div>
        </div>
      </div>
    </div>
  `
})
export class SoundPane {
  private readonly popover = inject(PopoverService);

  protected readonly i18n = useI18n();
  protected readonly system = inject(SystemState);
  protected readonly settings = inject(SystemSettingsStore);
  protected readonly alertLabel = computed(() => this.alertSoundName(this.settings.alertSound()));

  /** 提示音是真正的选择：选中的音色写回系统设置（没有真实播放）。 */
  protected pickAlertSound(anchor: Element): void {
    this.popover.menuUnder(
      anchor,
      ALERT_SOUNDS.map(id => ({
        id,
        label: this.alertSoundName(id),
        checked: this.settings.alertSound() === id,
        run: () => this.settings.alertSound.set(id)
      }))
    );
  }

  private alertSoundName(id: AlertSoundKey): string {
    const key: keyof typeof SETTINGS_EN = `settings.sound.alert.${id}`;
    return this.i18n.t(key);
  }
}
