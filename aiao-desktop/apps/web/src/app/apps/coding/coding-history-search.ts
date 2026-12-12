import { Component, computed, DestroyRef, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';

import { useCodingI18n } from '../../i18n/coding-catalog';
import { FocusTrap } from '../../shared/focus-trap';
import { Icon } from '../../shared/icon';
import { CODING_SESSION } from './coding-session';
import { CodingSessionList } from './coding-session-list';

@Component({
  selector: 'app-coding-history-search',
  imports: [CodingSessionList, FocusTrap, Icon],
  templateUrl: './coding-history-search.html',
  styleUrl: './coding-history-search.scss'
})
export class CodingHistorySearch {
  private readonly results = viewChild<ElementRef<HTMLElement>>('results');

  protected readonly i18n = useCodingI18n();
  protected readonly chat = inject(CODING_SESSION);
  protected readonly query = signal('');
  protected readonly remote = computed(() => !!this.query().trim() && this.chat.canSearchSessions());
  protected readonly rows = computed(() => {
    if (this.remote()) return this.chat.searchResults().rows;
    const query = this.query().trim().normalize('NFC').toLowerCase();
    return (this.chat.sessions() ?? []).filter(row => row.title.normalize('NFC').toLowerCase().includes(query));
  });
  protected readonly loading = computed(() =>
    this.remote() ? this.chat.searchResults().loading : this.chat.loadingHistory()
  );

  readonly folder = input.required<string>();
  readonly current = input<string>();
  readonly closed = output<void>();
  readonly opened = output<string>();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.chat.searchSessions(''));
  }

  protected search(query: string): void {
    this.query.set(query);
    this.chat.searchSessions(query);
  }

  protected more(): void {
    if (this.remote()) this.chat.loadMoreSearchResults();
    else this.chat.listSessions(this.chat.sessions()?.length ?? 0);
  }

  protected retry(): void {
    if (this.remote()) this.chat.loadMoreSearchResults();
    else this.chat.listSessions();
  }

  protected selectFirst(event: Event): void {
    if (event instanceof KeyboardEvent && event.isComposing) return;
    const row = this.rows()[0];
    if (!row || !this.chat.canSwitchSession()) return;
    event.preventDefault();
    this.opened.emit(row.id);
  }

  protected focusFirst(event: Event): void {
    const first = this.results()?.nativeElement.querySelector<HTMLButtonElement>(
      'app-coding-session-list button:not(:disabled)'
    );
    if (!first) return;
    event.preventDefault();
    first.focus();
  }

  protected close(event: Event): void {
    if (event instanceof KeyboardEvent && event.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    this.closed.emit();
  }
}
