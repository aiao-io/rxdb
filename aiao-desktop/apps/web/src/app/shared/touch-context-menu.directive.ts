import { DestroyRef, Directive, ElementRef, inject, output } from '@angular/core';

import { TouchContextMenuRequest, watchTouchContextMenu } from './touch-context-menu';

@Directive({
  selector: '[appTouchContextMenu]',
  host: {
    'data-touch-context-menu': '',
    '(pointerdown)': 'press($event)'
  }
})
export class TouchContextMenu {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private stop?: () => void;
  readonly appTouchContextMenu = output<TouchContextMenuRequest>();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop?.());
  }

  protected press(event: PointerEvent): void {
    if (event.pointerType !== 'touch' || !event.isPrimary || event.button !== 0) return;
    const target = event.target as Element;
    if (target.closest('[data-touch-context-menu]') !== this.host) return;
    if (target.closest('input, textarea, select, a[href], [contenteditable], [data-native-context-menu]')) return;
    const control = target.closest('button, [role="button"], [role="option"], [role="separator"]');
    if (control && control !== this.host && this.host.contains(control)) return;
    this.stop?.();
    this.stop = watchTouchContextMenu(event, this.host, request => this.appTouchContextMenu.emit(request));
  }
}
