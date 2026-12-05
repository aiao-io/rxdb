import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, computed, inject, signal } from '@angular/core';

import { DesktopBackup, DesktopStorageHealth } from '../../services/desktop-backup';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { PopoverService } from '../../services/popover';
import { Toast } from '../../services/toast';
import { Icon } from '../../shared/icon';
import { ResizableSidebar } from '../../shared/resizable-sidebar';
import { TrafficLights } from '../../shared/traffic-lights';
import { BackupPanel } from './backup-panel';
import { ErasePanel, FirstAidPanel } from './disk-panels';
import { NativeUninstallPanel } from './native-uninstall-panel';
import { NativeUpdatePanel } from './native-update-panel';

const bytes = (value: number | null, notReported: string): string =>
  value === null ? notReported : `${(value / 1024 / 1024).toFixed(1)} MiB`;

@Component({
  selector: 'app-disk-utility',
  imports: [Icon, ResizableSidebar, TrafficLights, BackupPanel],
  host: { style: 'display: contents' },
  templateUrl: './disk-utility.html'
})
export class DiskUtilityApp {
  private readonly popover = inject(PopoverService);
  private readonly toast = inject(Toast);
  private readonly backup = inject(DesktopBackup);
  private readonly win = inject(DesktopWindow);
  protected readonly i18n = useI18n();
  protected readonly native = this.backup.storageKind === 'tauri';
  protected readonly health = signal<DesktopStorageHealth | null>(null);
  protected readonly checking = signal(false);
  protected readonly facts = computed(() => {
    const value = this.health();
    if (!value) return [[this.i18n.t('apps.diskutil.storage'), this.i18n.t('apps.diskutil.checking')]];
    const notReported = this.i18n.t('apps.diskutil.notReported');
    if (value.kind === 'tauri') {
      return [
        [this.i18n.t('apps.diskutil.workspacePath'), value.path ?? this.i18n.t('apps.diskutil.unavailable')],
        [
          this.i18n.t('apps.diskutil.storage'),
          this.i18n.t(value.error ? 'apps.diskutil.unavailable' : 'apps.diskutil.available')
        ]
      ];
    }
    return [
      [this.i18n.t('apps.diskutil.origin'), location.origin],
      [this.i18n.t('apps.diskutil.usageEstimate'), bytes(value.usage, notReported)],
      [this.i18n.t('apps.diskutil.quotaEstimate'), bytes(value.quota, notReported)],
      [
        this.i18n.t('apps.diskutil.persistentStorage'),
        value.persisted ? this.i18n.t('apps.diskutil.granted') : this.i18n.t('apps.diskutil.notGranted')
      ],
      [
        this.i18n.t('apps.diskutil.opfs'),
        value.opfs ? this.i18n.t('apps.diskutil.available') : this.i18n.t('apps.diskutil.unavailable')
      ]
    ];
  });

  constructor() {
    const menus = inject(DesktopMenus);
    this.win.setMenus(computed(() => menus.standard('diskutil')));
    void this.refresh();
  }

  protected async refresh(): Promise<void> {
    this.checking.set(true);
    try {
      this.health.set(await this.backup.health());
    } finally {
      this.checking.set(false);
    }
  }

  protected async persist(): Promise<void> {
    try {
      this.toast.show(
        (await this.backup.persist()) ?
          this.i18n.t('apps.diskutil.grantedToast')
        : this.i18n.t('apps.diskutil.notGrantedToast')
      );
      await this.refresh();
    } catch (error) {
      this.toast.show(error instanceof Error ? error.message : String(error));
    }
  }

  protected firstAid(event: Event): void {
    const anchor = event.currentTarget as HTMLElement;
    this.popover.openComponent(FirstAidPanel, {
      x: innerWidth / 2 - 200,
      y: 160,
      origin: 'top center',
      focus: true,
      onClose: () => anchor.focus()
    });
  }

  protected checkForUpdates(event: Event): void {
    const anchor = event.currentTarget as HTMLElement;
    this.popover.openComponent(NativeUpdatePanel, {
      x: Math.max(12, innerWidth / 2 - 220),
      y: 120,
      origin: 'top center',
      focus: true,
      onClose: () => anchor.focus()
    });
  }

  protected uninstall(event: Event): void {
    const anchor = event.currentTarget as HTMLElement;
    const storage = this.health();
    this.popover.openComponent(
      NativeUninstallPanel,
      {
        x: Math.max(12, innerWidth / 2 - 220),
        y: 120,
        origin: 'top center',
        focus: true,
        onClose: () => anchor.focus()
      },
      { workspacePath: storage?.kind === 'tauri' ? storage.path : null }
    );
  }

  protected erase(event: Event): void {
    const anchor = event.currentTarget as HTMLElement;
    this.popover.openComponent(
      ErasePanel,
      { x: innerWidth / 2 - 170, y: 180, origin: 'top center', focus: true, onClose: () => anchor.focus() },
      { windowId: this.win.id, native: this.native }
    );
  }
}
