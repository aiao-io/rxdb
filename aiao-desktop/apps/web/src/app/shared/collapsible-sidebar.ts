import { DestroyRef, computed, inject, signal, type Signal, type WritableSignal } from '@angular/core';
import { bindDrag } from '@ui-sdk/core';

import { clamp } from './format';

const MIN_WIDTH = 132;
const SNAP_DISTANCE = 24;
const KEY_STEP = 16;

/** Finder 式侧栏宽度，支持拖动收起和从窗口左缘拖出。 */
export class CollapsibleSidebar {
  private readonly size: WritableSignal<number>;
  private readonly preview = signal<number | null>(null);
  private restoreWidth: number;
  private stopDrag: (() => void) | null = null;

  readonly maxWidth: Signal<number>;
  readonly width = computed(() => Math.min(this.preview() ?? this.size(), this.maxWidth()));
  readonly visible = computed(() => this.width() > 0);

  constructor(layoutWidth: Signal<number>, minContentWidth: number, initialWidth = 200) {
    this.size = signal(initialWidth);
    this.restoreWidth = initialWidth;
    this.maxWidth = computed(() => Math.max(MIN_WIDTH, layoutWidth() - minContentWidth));
    inject(DestroyRef).onDestroy(() => this.stopDrag?.());
  }

  toggle(): void {
    this.size.update(width => (width === 0 ? this.restoreWidth : 0));
  }

  drag(event: PointerEvent): void {
    if (event.button !== 0 || this.stopDrag) return;
    const handle = event.currentTarget as HTMLElement;
    const initialWidth = this.width();
    const snapPoint = initialWidth === 0 ? SNAP_DISTANCE : MIN_WIDTH - SNAP_DISTANCE;
    event.preventDefault();
    handle.focus({ preventScroll: true });
    this.stopDrag = bindDrag(handle, event, {
      onMove: ({ x }) => {
        const candidate = initialWidth + x - event.clientX;
        this.preview.set(candidate <= snapPoint ? 0 : clamp(candidate, MIN_WIDTH, this.maxWidth()));
      },
      onEnd: (_event, canceled) => {
        const width = this.width();
        if (!canceled && width !== initialWidth) this.setWidth(width);
        this.preview.set(null);
        this.stopDrag = null;
      }
    });
  }

  key(event: KeyboardEvent): void {
    if (this.stopDrag) return;
    const width = this.width();
    switch (event.key) {
      case 'Enter':
        this.toggle();
        break;
      case 'Home':
        this.setWidth(0);
        break;
      case 'End':
        this.setWidth(this.maxWidth());
        break;
      case 'ArrowLeft':
        this.setWidth(width <= MIN_WIDTH ? 0 : Math.max(MIN_WIDTH, width - KEY_STEP));
        break;
      case 'ArrowRight':
        this.setWidth(clamp(width + KEY_STEP, MIN_WIDTH, this.maxWidth()));
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  private setWidth(width: number): void {
    if (width > 0) this.restoreWidth = width;
    this.size.set(width);
  }
}
