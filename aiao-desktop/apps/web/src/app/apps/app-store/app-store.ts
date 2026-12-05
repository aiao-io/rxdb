import type { DesktopCapability } from '@aiao/orbit/desktop';
import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, computed, inject, signal } from '@angular/core';

import { AppInstallationFlow } from '../../services/app-installation-flow';
import { InstalledApplications } from '../../services/installed-applications';
import { FocusTrap } from '../../shared/focus-trap';
import { Icon } from '../../shared/icon';
import { TrafficLights } from '../../shared/traffic-lights';
import { AppStoreDemo } from './app-store-demo';
import { filterCatalog } from './app-store-model';
import { DemoSection, STORE_SECTIONS, StoreSection } from './app-store-sections';

/** 桌面能力说明文案的消息 key（确认面板里按当前语言解析展示）。 */
const capabilityNameKeys: Readonly<Record<DesktopCapability, string>> = {
  window: 'apps.appstore.capability.window',
  menu: 'apps.appstore.capability.menu',
  app: 'apps.appstore.capability.app',
  appearance: 'apps.appstore.capability.appearance',
  'appearance:write': 'apps.appstore.capability.appearanceWrite',
  notification: 'apps.appstore.capability.notification',
  'clipboard:read': 'apps.appstore.capability.clipboardRead',
  'clipboard:write': 'apps.appstore.capability.clipboardWrite',
  'filesystem:read': 'apps.appstore.capability.filesystemRead',
  'filesystem:write': 'apps.appstore.capability.filesystemWrite',
  workspace: 'apps.appstore.capability.workspace'
};

@Component({
  selector: 'app-app-store',
  imports: [AppStoreDemo, FocusTrap, Icon, TrafficLights],
  providers: [AppInstallationFlow],
  templateUrl: './app-store.html',
  styleUrl: './app-store.scss'
})
export class AppStore {
  protected readonly applications = inject(InstalledApplications);
  protected readonly flow = inject(AppInstallationFlow);
  protected readonly i18n = useI18n();
  protected readonly sections = STORE_SECTIONS;
  protected readonly section = signal<StoreSection>('discover');
  protected readonly query = signal('');
  protected readonly visibleItems = computed(() =>
    filterCatalog(this.flow.items(), item => `${item.latest.name} ${item.latest.summary} ${item.origin}`, this.query())
  );

  protected select(section: StoreSection): void {
    this.query.set('');
    if (section === this.section()) return;
    this.section.set(section);
    if (section === 'approved') void this.flow.refresh();
  }

  protected selectFromContent(section: DemoSection, navigation: HTMLElement): void {
    this.select(section);
    navigation.querySelector<HTMLButtonElement>(`[data-store-section="${section}"]`)?.focus();
  }

  protected capability(value: DesktopCapability): string {
    return this.i18n.t(capabilityNameKeys[value]);
  }

  protected cancel(event: Event): void {
    event.stopPropagation();
    this.flow.cancel();
  }
}
