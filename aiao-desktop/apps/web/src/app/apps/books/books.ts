import { NgOptimizedImage } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild
} from '@angular/core';

import { Preferences } from '../../data/preferences';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { Toast } from '../../services/toast';
import { Icon } from '../../shared/icon';
import { TrafficLights } from '../../shared/traffic-lights';
import {
  BOOKS,
  BookTextError,
  filterBooks,
  isChapterIndex,
  loadBook,
  readBookText,
  type Book,
  type Reading
} from './book-catalog';
import { BookReader } from './book-reader';
import { useBooksI18n } from './books-i18n';

const COLLECTIONS = [
  { id: 'all', name: 'books.all', icon: 'g-docs' },
  { id: 'reading', name: 'books.reading', icon: 'g-clock-a' }
] as const;

type Collection = (typeof COLLECTIONS)[number];

@Component({
  selector: 'app-books',
  imports: [NgOptimizedImage, Icon, TrafficLights, BookReader],
  host: { style: 'display: contents' },
  templateUrl: './books.html',
  styleUrl: './books.scss'
})
export class BooksApp {
  private readonly injector = inject(Injector);
  private readonly preferences = inject(Preferences);
  private readonly toast = inject(Toast);
  private readonly searchField = viewChild<ElementRef<HTMLInputElement>>('search');
  private request: AbortController | undefined;
  private progressWrite = Promise.resolve();
  private returnTo = 'text';
  protected readonly i18n = useBooksI18n();
  protected readonly collections = COLLECTIONS;
  protected readonly collection = signal<Collection>(COLLECTIONS[0]);
  protected readonly query = signal('');
  protected readonly listView = signal(false);
  protected readonly reading = signal<Reading | null>(null);
  protected readonly loading = signal<string | null>(null);
  protected readonly failure = signal<string | null>(null);
  protected readonly visible = computed(() => {
    const inCollection =
      this.collection().id === 'all' ? BOOKS : BOOKS.filter(book => this.position(book) !== undefined);
    return filterBooks(inCollection, this.query());
  });

  constructor() {
    const menus = inject(DesktopMenus);
    inject(DesktopWindow).setMenus(computed(() => menus.standard('books')));
    inject(DestroyRef).onDestroy(() => this.request?.abort());
  }

  protected openBook(book: Book): Promise<void> {
    return this.open(book.title, book.id, async signal => {
      const chapters = await loadBook(book.id, signal);
      await this.progressWrite;
      await this.preferences.ready;
      const saved = this.position(book);
      const start = Math.min(saved ?? 0, chapters.length - 1);
      return { kind: 'edition', book, chapters, start };
    });
  }

  protected openText(picker: HTMLInputElement): void {
    const file = picker.files?.item(0);
    if (!file) return;
    picker.value = '';
    void this.open(file.name, 'text', async () => ({ kind: 'text', name: file.name, text: await readBookText(file) }));
  }

  protected closeReader(): void {
    const target = this.returnTo;
    this.reading.set(null);
    afterNextRender(
      () => {
        const search = this.searchField()?.nativeElement;
        const library = search?.closest('.books-library');
        const origin = library?.querySelector<HTMLButtonElement>(`[data-books-open="${target}"]`);
        (origin ?? search)?.focus();
      },
      { injector: this.injector }
    );
  }

  protected remember(index: number): void {
    const current = this.reading();
    if (current?.kind !== 'edition') return;
    this.progressWrite = this.preferences.set(`books:chapter:${current.book.id}`, index).catch(() => {
      this.toast.show('books.saveFailed');
    });
  }

  private position(book: Book): number | undefined {
    return this.preferences.get(`books:chapter:${book.id}`, isChapterIndex);
  }

  private async open(title: string, origin: string, load: (signal: AbortSignal) => Promise<Reading>): Promise<void> {
    this.request?.abort();
    const request = new AbortController();
    this.request = request;
    this.loading.set(title);
    this.failure.set(null);
    try {
      const reading = await load(request.signal);
      if (request.signal.aborted) return;
      this.returnTo = origin;
      this.reading.set(reading);
      if (reading.kind === 'edition' && this.position(reading.book) === undefined) this.remember(reading.start);
    } catch (error: unknown) {
      if (!request.signal.aborted) this.failure.set(error instanceof BookTextError ? error.key : 'books.loadFailed');
    } finally {
      if (this.request === request) {
        this.request = undefined;
        this.loading.set(null);
      }
    }
  }
}
