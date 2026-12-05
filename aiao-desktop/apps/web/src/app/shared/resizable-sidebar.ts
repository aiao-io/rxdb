import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal } from '@angular/core';

import { useI18n } from '@aiao/rxdb-i18n-angular';
import { bindDrag } from '@ui-sdk/core';

import { DesktopWindow } from '../services/desktop-window';
import { clamp } from './format';

/** 为毛玻璃侧栏提供分隔线，保留内容区所需的最小宽度。 */
@Component({
  selector: 'app-resizable-sidebar',
  host: {
    '[id]': 'id',
    '[class.sidebar-resizing]': 'previewWidth() !== null',
    '[style.min-width.px]': 'sidebarOpen() ? minWidth() : null',
    '[style.max-width.px]': 'sidebarOpen() ? maxWidth() : null',
    '[style.width.px]': 'sidebarOpen() ? previewWidth() ?? preferredWidth() : null'
  },
  template: `
    <ng-content />
    @if (sidebarOpen()) {
      <div
        class="sidebar-splitter"
        [attr.aria-controls]="id"
        [attr.aria-label]="i18n.t('shell.window.sidebar')"
        [attr.aria-valuemax]="maxWidth()"
        [attr.aria-valuemin]="minWidth()"
        [attr.aria-valuenow]="width()"
        (keydown)="resizeWithKeys($event)"
        (pointerdown)="startResize($event)"
        aria-orientation="vertical"
        data-nodrag
        role="separator"
        tabindex="0"
      ></div>
    }
  `,
  styleUrl: './resizable-sidebar.scss'
})
export class ResizableSidebar {
  private readonly win = inject(DesktopWindow);
  private readonly pane = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly layoutWidth = signal(this.win.initialBox.width);
  private stopDrag: (() => void) | null = null;

  protected readonly id = `${this.win.id}-sidebar`;
  protected readonly i18n = useI18n();
  protected readonly width = signal(0);
  protected readonly preferredWidth = signal<number | null>(null);
  protected readonly previewWidth = signal<number | null>(null);
  protected readonly minWidth = computed(() => Math.min(this.sidebarMinWidth(), Math.floor(this.layoutWidth() / 2)));
  protected readonly maxWidth = computed(() => Math.max(this.minWidth(), this.layoutWidth() - this.contentMinWidth()));

  readonly sidebarOpen = input(true);
  readonly sidebarMinWidth = input(132);
  readonly contentMinWidth = input(280);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender({
      read: () => {
        const layout = this.pane.parentElement!;
        const measure = () => {
          this.layoutWidth.set(layout.clientWidth);
          this.width.set(this.pane.offsetWidth);
        };
        const observer = new ResizeObserver(measure);
        observer.observe(layout);
        observer.observe(this.pane);
        measure();
        destroyRef.onDestroy(() => observer.disconnect());
      }
    });
    destroyRef.onDestroy(() => this.stopDrag?.());
  }

  protected startResize(event: PointerEvent): void {
    if (event.button !== 0 || !event.isPrimary || this.stopDrag) return;
    const handle = event.currentTarget as HTMLElement;
    const initial = this.pane.offsetWidth;
    event.preventDefault();
    handle.focus({ preventScroll: true });
    this.previewWidth.set(initial);
    this.stopDrag = bindDrag(handle, event, {
      cancelOnEscape: true,
      onMove: ({ x }) => this.previewWidth.set(this.clampWidth(initial + x - event.clientX)),
      onEnd: (_event, canceled) => {
        const width = this.previewWidth();
        if (!canceled && width !== null && width !== initial) this.preferredWidth.set(this.clampWidth(width));
        this.previewWidth.set(null);
        this.stopDrag = null;
      }
    });
  }

  protected resizeWithKeys(event: KeyboardEvent): void {
    if (this.stopDrag) return;
    const width = this.pane.offsetWidth;
    const sizes: Readonly<Record<string, number>> = {
      ArrowLeft: width - 16,
      ArrowRight: width + 16,
      Home: this.minWidth(),
      End: this.maxWidth()
    };
    if (!Object.hasOwn(sizes, event.key)) return;
    event.preventDefault();
    this.preferredWidth.set(this.clampWidth(sizes[event.key]));
  }

  private clampWidth(width: number): number {
    return clamp(Math.round(width), this.minWidth(), this.maxWidth());
  }
}
