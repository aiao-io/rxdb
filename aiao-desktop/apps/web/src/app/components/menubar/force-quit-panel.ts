import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, computed, inject, linkedSignal } from '@angular/core';
import { ApplicationRegistry } from '../../services/application-registry';
import { appDisplayName } from '../../services/desktop-app-name';
import { DesktopAppId } from '../../services/desktop-apps';
import { PopoverService } from '../../services/popover';
import { WindowManager } from '../../services/window-manager';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-force-quit-panel',
  imports: [Icon],
  host: { class: 'pop', role: 'dialog', 'aria-labelledby': 'force-quit-title' },
  styleUrl: './force-quit-panel.scss',
  template: `
    <header>
      <div class="lights">
        <button class="close" [attr.aria-label]="i18n.t('shell.window.close')" (click)="close()" type="button">
          <svg appIcon="g-x"></svg>
        </button>
        <span aria-hidden="true"></span>
        <span aria-hidden="true"></span>
      </div>
      <h2 id="force-quit-title">{{ i18n.t('shell.forceQuit.title') }}</h2>
    </header>
    <div class="body">
      <p id="force-quit-instructions">{{ i18n.t('shell.forceQuit.instructions') }}</p>
      <div class="apps" aria-labelledby="force-quit-instructions" role="radiogroup">
        @for (id of running(); track id) {
          <label class="app-row" [class.selected]="selected() === id">
            <!-- roving tabindex：整组单选只有选中项是 Tab 停靠点（0），其余 -1，方向键在组内移动选择（原生单选组的行为）。 -->
            <input
              [attr.data-autofocus]="selected() === id ? '' : null"
              [attr.data-q]="id"
              [attr.tabindex]="selected() === id ? 0 : -1"
              [checked]="selected() === id"
              (change)="selected.set(id)"
              name="force-quit-app"
              type="radio"
            />
            <svg [appIcon]="apps()[id].icon" aria-hidden="true"></svg>
            <span>{{ appName(apps()[id]) }}</span>
          </label>
        } @empty {
          <p class="empty">{{ i18n.t('shell.forceQuit.noneOpen') }}</p>
        }
      </div>
      <div class="actions">
        <button
          class="mac-dialog-button mac-dialog-button--primary"
          [disabled]="!selected()"
          (click)="quit()"
          type="button"
        >
          {{ i18n.t('shell.forceQuit.action') }}
        </button>
      </div>
    </div>
  `
})
export class ForceQuitPanel {
  private readonly wm = inject(WindowManager);
  private readonly popover = inject(PopoverService);
  protected readonly apps = inject(ApplicationRegistry).apps;
  protected readonly i18n = useI18n();
  protected readonly appName = appDisplayName.bind(null, this.i18n);

  protected readonly running = computed(() => [
    ...new Set(
      this.wm
        .windows()
        .filter(win => !win.closing())
        .map(win => win.appId)
    )
  ]);
  protected readonly selected = linkedSignal<readonly DesktopAppId[], DesktopAppId | undefined>({
    source: this.running,
    computation: (running, previous) => {
      const id = previous?.value ?? this.wm.front()?.appId;
      return id && running.includes(id) ? id : running[0];
    }
  });

  protected close(): void {
    this.popover.close(true, 'command');
  }

  protected quit(): void {
    const id = this.selected();
    if (!id) return;
    this.close();
    this.wm.quitApp(id);
  }
}
