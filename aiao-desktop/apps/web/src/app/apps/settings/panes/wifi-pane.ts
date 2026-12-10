import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, computed, inject, output } from '@angular/core';

import { SystemState } from '../../../services/system-state';
import { Icon } from '../../../shared/icon';
import { NETWORKS } from '../../../shared/networks';
import { WifiBars } from '../../../shared/status-glyphs';
import { ToggleSwitch } from '../toggle-switch';

/** Wi‑Fi：总开关、当前网络和附近的网络（点一下切换，不弹提示）。 */
@Component({
  selector: 'app-wifi-pane',
  imports: [Icon, ToggleSwitch, WifiBars],
  host: { style: 'display: contents' },
  template: `
    <div class="st-group">
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.section.wifi') }}</div>
        <div class="rt">
          <button
            [(appSwitch)]="system.wifi"
            [attr.aria-label]="i18n.t('settings.section.wifi')"
            data-k="wifi"
            type="button"
          ></button>
        </div>
      </div>
    </div>
    <div class="st-label">{{ i18n.t('settings.wifi.knownNetwork') }}</div>
    <div class="st-group">
      <div class="st-item">
        <div class="lb" style="min-width: 0; flex: 1">
          {{ system.wifiName() }}
          <div class="hint">{{ i18n.t('settings.connected') }} · 1.2 Gbps</div>
        </div>
        <div class="rt">
          <svg appIcon="g-lock"></svg>
          <app-wifi-bars [strength]="3" />
          <button class="btn" tabindex="0" type="button">{{ i18n.t('settings.wifi.details') }}</button>
        </div>
      </div>
    </div>
    <div class="st-label">{{ i18n.t('settings.wifi.otherNetworks') }}</div>
    <div class="st-group">
      @for (net of others(); track net.n) {
        <div
          class="st-item"
          [attr.data-net]="net.n"
          (click)="join(net.n)"
          (keydown.enter)="joinByKey($event, net.n)"
          (keydown.space)="joinByKey($event, net.n)"
          role="button"
          tabindex="0"
        >
          <div class="lb" style="min-width: 0; flex: 1">{{ net.n }}</div>
          <div class="rt">
            @if (net.lock) {
              <svg appIcon="g-lock"></svg>
            }
            <app-wifi-bars [strength]="net.s" />
          </div>
        </div>
      }
    </div>
  `
})
export class WifiPane {
  protected readonly i18n = useI18n();
  protected readonly system = inject(SystemState);
  protected readonly others = computed(() => NETWORKS.filter(net => net.n !== this.system.wifiName()));

  /** 换网络后面板整块重绘（原来的行为）。 */
  readonly rerender = output<void>();

  /** 网络行是自绘按钮：Enter 与空格都加入，空格不滚动面板。 */
  protected joinByKey(event: Event, name: string): void {
    event.preventDefault();
    this.join(name);
  }

  protected join(name: string): void {
    this.system.wifiName.set(name);
    this.rerender.emit();
  }
}
