import { Component, inject, input, output, signal } from '@angular/core';

import { useCodingI18n } from '../../i18n/coding-catalog';
import type { MenuEntry } from '../../services/menu';
import { PopoverService, RETURNS_FOCUS } from '../../services/popover';
import { Icon } from '../../shared/icon';
import { groupFolders, type GatewayProject } from './coding-folders';
import { CODING_SESSION } from './coding-session';

@Component({
  selector: 'app-coding-folder-picker',
  imports: [Icon],
  templateUrl: './coding-folder-picker.html',
  styleUrl: './coding-folder-picker.scss'
})
export class CodingFolderPicker {
  private readonly popover = inject(PopoverService);
  protected readonly i18n = useCodingI18n();
  protected readonly chat = inject(CODING_SESSION);
  protected readonly expanded = signal(false);

  readonly label = input.required<string>();
  readonly path = input<string | null>(null);
  readonly recent = input<readonly string[]>([]);
  readonly disabled = input(false);
  readonly chosen = output<string>();

  protected open(trigger: HTMLButtonElement): void {
    if (this.expanded()) return this.popover.close(false, 'dismiss');
    const { recent, other } = groupFolders(this.chat.projects(), this.recent());
    const group = (label: string, folders: readonly GatewayProject[]): MenuEntry[] =>
      folders.length ? [{ head: this.i18n.t(label) }, ...folders.map(folder => this.choice(folder))] : [];
    const items = [...group('apps.coding.recentFolders', recent), ...group('apps.coding.allFolders', other)];
    if (!items.length) items.push({ head: this.i18n.t('apps.coding.gatewayProjectsEmpty') });
    items.push('-', {
      id: 'refresh-folders',
      icon: 'g-reload',
      label: this.i18n.t('apps.coding.gatewayProjectsRefresh'),
      run: () => this.chat.refreshProjects()
    });
    const rect = trigger.getBoundingClientRect();
    this.popover.openMenu(items, {
      x: rect.left,
      y: rect.top,
      above: true,
      origin: 'bottom left',
      focus: true,
      label: this.i18n.t('apps.coding.workingFolders'),
      onClose: reason => {
        this.expanded.set(false);
        if (trigger.isConnected && RETURNS_FOCUS.has(reason)) trigger.focus({ preventScroll: true });
      }
    });
    this.expanded.set(true);
  }

  private choice(folder: GatewayProject): MenuEntry {
    return {
      id: folder.id,
      label: folder.name,
      icon: 'g-folder-g',
      checked: folder.id === this.chat.projectId(),
      run: () => this.chosen.emit(folder.id)
    };
  }
}
