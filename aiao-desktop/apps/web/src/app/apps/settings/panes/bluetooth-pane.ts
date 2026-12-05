import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, computed, inject } from '@angular/core';

import { SystemState } from '../../../services/system-state';
import { ToggleSwitch } from '../toggle-switch';

/** 蓝牙：总开关写回系统状态，设备列表是静态信息（连接状态只是展示）。 */
@Component({
  selector: 'app-bluetooth-pane',
  imports: [ToggleSwitch],
  host: { style: 'display: contents' },
  template: `
    <div class="st-group">
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.section.bluetooth') }}</div>
        <div class="rt">
          <button
            [(appSwitch)]="system.bluetooth"
            [attr.aria-label]="i18n.t('settings.section.bluetooth')"
            data-k="bt"
            type="button"
          ></button>
        </div>
      </div>
    </div>
    <div class="st-label">{{ i18n.t('settings.bluetooth.devices') }}</div>
    <div class="st-group">
      @for (device of devices(); track device.name) {
        <div class="st-item">
          <div class="lb" style="min-width: 0; flex: 1">
            {{ device.name }}
            <div class="hint">{{ device.status }}</div>
          </div>
          <div class="rt">
            <span style="font-size: 12px; color: var(--txt-2)">{{ device.status }}</span>
          </div>
        </div>
      }
    </div>
  `
})
export class BluetoothPane {
  protected readonly i18n = useI18n();
  protected readonly system = inject(SystemState);
  protected readonly devices = computed(() => {
    const connected = this.i18n.t('settings.connected');
    return [
      { name: 'AirPods Pro', status: connected },
      { name: this.i18n.t('settings.bluetooth.keyboard'), status: connected },
      { name: this.i18n.t('settings.bluetooth.trackpad'), status: `${connected} · 92%` },
      { name: 'Sony WH‑1000XM5', status: this.i18n.t('settings.notConnected') }
    ];
  });
}
