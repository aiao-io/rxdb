import { Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import { extensionOf } from '../../disk/disk-kinds';
import { useShelfI18n, type SHELF_EN } from '../../i18n/shelf-catalog';

export type Reader = 'podcasts' | 'tv' | 'books';
const FORMATS = {
  podcasts: ['mp3', 'wav', 'm4a', 'ogg', 'webm'],
  tv: ['mp4', 'mov', 'webm'],
  books: ['txt', 'md']
};

type View = { name: string; text: string } | { name: string; url: string };

@Component({
  selector: 'app-shelf-file',
  template: `
    <button class="btn" #openButton (click)="picker.click()" tabindex="0" type="button">
      {{ i18n.t('shelf.local') }} ({{ accept() }})
    </button>
    <input #picker [accept]="accept()" (change)="open(picker)" hidden type="file" />
    @if (failure(); as key) {
      <p role="alert">{{ i18n.t(key) }}</p>
    }
    @if (view(); as file) {
      <section>
        <h3>{{ file.name }}</h3>
        @if ('text' in file) {
          <pre>{{ file.text }}</pre>
        } @else if (reader() === 'tv') {
          <video
            [attr.aria-label]="file.name"
            [src]="file.url"
            (error)="decodeError(file)"
            controls
            preload="metadata"
            tabindex="0"
          ></video>
        } @else {
          <audio
            [attr.aria-label]="file.name"
            [src]="file.url"
            (error)="decodeError(file)"
            controls
            preload="metadata"
            tabindex="0"
          ></audio>
        }
        <button class="btn" (click)="clear(); openButton.focus()" tabindex="0" type="button">
          {{ i18n.t('shelf.close') }}
        </button>
      </section>
    }
  `,
  styles: `
    :host {
      display: block;
      margin-block: 12px;
    }
    pre {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      max-height: 40vh;
      overflow: auto;
    }
    video,
    audio {
      display: block;
      max-width: 100%;
      max-height: 36vh;
      margin-bottom: 8px;
    }
  `
})
export class ShelfFile {
  private generation = 0;
  protected readonly i18n = useShelfI18n();
  protected readonly accept = computed(() => FORMATS[this.reader()].map(ext => '.' + ext).join(','));
  protected readonly failure = signal<keyof typeof SHELF_EN | null>(null);
  protected readonly view = signal<View | null>(null);
  readonly reader = input.required<Reader>();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clear());
  }

  protected async open(picker: HTMLInputElement): Promise<void> {
    const file = picker.files?.[0];
    if (!file) return;
    picker.value = '';
    this.clear();
    const generation = this.generation;
    if (!FORMATS[this.reader()].includes(extensionOf(file.name))) return this.failure.set('shelf.format');
    if (this.reader() !== 'books') {
      this.view.set({ name: file.name, url: URL.createObjectURL(file) });
      return;
    }
    if (file.size >= 4 * 1024 * 1024) return this.failure.set('shelf.textLimit');
    try {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
      if (this.generation === generation) this.view.set({ name: file.name, text });
    } catch {
      if (this.generation === generation) this.failure.set('shelf.failed');
    }
  }

  protected decodeError(file: View): void {
    if (file !== this.view()) return;
    this.clear();
    this.failure.set('shelf.failed');
  }

  protected clear(): void {
    this.generation++;
    const previous = this.view();
    if (previous && 'url' in previous) URL.revokeObjectURL(previous.url);
    this.view.set(null);
    this.failure.set(null);
  }
}
