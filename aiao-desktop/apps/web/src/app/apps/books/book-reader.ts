import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild
} from '@angular/core';

import { Icon } from '../../shared/icon';
import { TrafficLights } from '../../shared/traffic-lights';
import type { Reading } from './book-catalog';
import { useBooksI18n } from './books-i18n';

@Component({
  selector: 'app-book-reader',
  imports: [Icon, TrafficLights],
  host: { style: 'display: contents' },
  templateUrl: './book-reader.html',
  styleUrl: './book-reader.scss'
})
export class BookReader {
  private readonly injector = inject(Injector);
  private readonly back = viewChild.required<ElementRef<HTMLButtonElement>>('back');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');

  protected readonly i18n = useBooksI18n();
  protected readonly edition = computed(() => {
    const reading = this.reading();
    return reading.kind === 'edition' ? reading : null;
  });
  protected readonly chapter = linkedSignal(() => this.edition()?.start ?? 0);
  protected readonly contents = signal(false);
  protected readonly size = signal(20);

  readonly reading = input.required<Reading>();
  readonly closed = output<void>();
  readonly chapterChanged = output<number>();

  constructor() {
    afterNextRender(() => this.back().nativeElement.focus());
  }

  protected goTo(index: number): void {
    this.chapter.set(index);
    this.chapterChanged.emit(index);
    afterNextRender(
      () => {
        const body = this.body().nativeElement;
        body.scrollTop = 0;
        body.focus({ preventScroll: true });
      },
      { injector: this.injector }
    );
  }
}
