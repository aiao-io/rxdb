import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, computed, inject } from '@angular/core';

import { SystemState } from '../../../services/system-state';
import { RemoteTargetPane } from './remote-target-pane';

/** 网络：几个网络服务的连接状态（静态信息），Wi‑Fi 一行跟着当前网络名走。 */
@Component({
  selector: 'app-network-pane',
  imports: [RemoteTargetPane],
  host: { style: 'display: contents' },
  template: `
    <div class="st-group">
      @for (service of services(); track service.name) {
        <div class="st-item">
          <span
            [style.background]="service.colour"
            style="width: 9px; height: 9px; border-radius: 50%; flex: none"
          ></span>
          <div class="lb" style="min-width: 0; flex: 1">
            {{ service.name }}
            <div class="hint">{{ service.status }}</div>
          </div>
        </div>
      }
    </div>
    <div class="st-group">
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.network.firewall') }}</div>
        <div class="rt">
          <span style="font-size: 12px; color: var(--txt-2)">{{ i18n.t('shell.controlCentre.on') }}</span>
        </div>
      </div>
    </div>
    <app-remote-target-pane />
  `
})
export class NetworkPane {
  private readonly system = inject(SystemState);

  protected readonly i18n = useI18n();
  protected readonly services = computed(() => [
    { name: this.i18n.t('settings.section.wifi'), status: this.system.wifiName(), colour: '#30d158' },
    {
      name: this.i18n.t('settings.network.thunderbolt'),
      status: this.i18n.t('settings.notConnected'),
      colour: '#8e8e93'
    },
    { name: this.i18n.t('settings.network.vpnHome'), status: this.i18n.t('settings.notConnected'), colour: '#8e8e93' }
  ]);
}
