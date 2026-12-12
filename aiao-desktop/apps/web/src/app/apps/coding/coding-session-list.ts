import { Component, computed, input, output } from '@angular/core';

import { useCodingI18n } from '../../i18n/coding-catalog';
import { Icon } from '../../shared/icon';
import type { SessionRow } from './coding-session';

@Component({
  selector: 'app-coding-session-list',
  imports: [Icon],
  template: `
    <ul [attr.aria-label]="label()" role="list">
      @for (row of displayRows(); track row.id) {
        <li>
          <button
            [attr.aria-current]="row.id === current() ? 'page' : null"
            [attr.aria-describedby]="row.updated ? 'cladue-recent-' + row.id : null"
            [attr.aria-label]="row.title"
            [disabled]="disabled()"
            [title]="row.title"
            (click)="opened.emit(row.id)"
            tabindex="0"
            type="button"
          >
            <svg appIcon="g-docs"></svg>
            <span>{{ row.title }}</span>
          </button>
          @if (row.updated) {
            <time [attr.datetime]="row.updated.iso" [id]="'cladue-recent-' + row.id">{{ row.updated.label }}</time>
          }
        </li>
      }
    </ul>
  `,
  styleUrl: './coding-session-list.scss'
})
export class CodingSessionList {
  private readonly i18n = useCodingI18n();

  protected readonly displayRows = computed(() => {
    const format = new Intl.DateTimeFormat(this.i18n.locale(), { dateStyle: 'medium', timeStyle: 'short' });
    return this.rows().map(row => {
      if (!this.showTime() || row.updatedAt === undefined) return { ...row, updated: null };
      const date = new Date(row.updatedAt);
      return { ...row, updated: { iso: date.toISOString(), label: format.format(date) } };
    });
  });

  readonly rows = input.required<readonly SessionRow[]>();
  readonly label = input.required<string>();
  readonly current = input<string>();
  readonly disabled = input(false);
  readonly showTime = input(false);
  readonly opened = output<string>();
}
