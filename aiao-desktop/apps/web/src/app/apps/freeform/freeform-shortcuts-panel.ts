import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, inject } from '@angular/core';

import { PopoverService } from '../../services/popover';
import { FREEFORM_EDIT_SHORTCUTS, FREEFORM_TOOL_SHORTCUTS } from './freeform-shortcuts';

@Component({
  selector: 'app-freeform-shortcuts',
  host: { class: 'pop' },
  styles: `
    :host {
      width: min(360px, calc(100vw - 24px));
      padding: 12px 14px;
    }
    h2 {
      margin: 0;
      font-size: 14px;
    }
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    dl {
      max-height: min(400px, calc(100vh - 104px));
      overflow: auto;
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, auto);
      align-items: baseline;
      gap: 7px 12px;
      margin: 12px 0 0;
      font-size: 12px;
    }
    dd {
      margin: 0;
      color: var(--txt-2);
      text-align: end;
    }
    kbd {
      font: inherit;
      font-variant-numeric: tabular-nums;
    }
  `,
  template: `
    <section
      [attr.aria-label]="i18n.t('shell.menu.keyboardShortcuts')"
      (keydown.escape)="popover.close(true, 'escape')"
      aria-modal="true"
      role="dialog"
    >
      <header>
        <h2>{{ i18n.t('shell.menu.keyboardShortcuts') }}</h2>
        <button class="btn" (click)="popover.close(true, 'command')" data-autofocus tabindex="0" type="button">
          {{ i18n.t('shell.window.close') }}
        </button>
      </header>
      <dl>
        @for (item of shortcuts; track item.label) {
          <dt>{{ i18n.t(item.label) }}</dt>
          <dd>
            <kbd>{{ item.keys }}</kbd>
          </dd>
        }
      </dl>
    </section>
  `
})
export class FreeformShortcutsPanel {
  protected readonly i18n = useI18n();
  protected readonly popover = inject(PopoverService);
  protected readonly shortcuts = [
    ...Object.entries(FREEFORM_TOOL_SHORTCUTS).map(([key, tool]) => ({ label: tool.label, keys: key.toUpperCase() })),
    ...Object.values(FREEFORM_EDIT_SHORTCUTS)
  ];
}
