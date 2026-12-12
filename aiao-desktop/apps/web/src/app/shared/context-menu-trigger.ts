import { DestroyRef, Directive, ElementRef, inject, input, output } from '@angular/core';

import { ContextMenuRequest, watchTouchContextMenu } from './touch-context-menu';

@Directive({
  selector: '[appContextMenu]',
  host: {
    'data-touch-context-menu': '',
    '(contextmenu)': 'open($event)',
    '(pointerdown)': 'press($event)'
  }
})
export class ContextMenuTrigger {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private stop?: () => void;
  readonly appContextMenuEnabled = input(true);
  readonly appContextMenuExclude = input('');
  readonly appContextMenu = output<ContextMenuRequest>();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop?.());
  }

  protected open(event: ContextMenuRequest): void {
    if (this.appContextMenuEnabled()) this.appContextMenu.emit(event);
  }

  protected press(event: PointerEvent): void {
    if (!this.appContextMenuEnabled() || event.pointerType !== 'touch' || !event.isPrimary || event.button !== 0)
      return;
    const target = event.target as Element;
    if (target.closest('[data-touch-context-menu]') !== this.host) return;
    if (target.closest('input, textarea, select, a[href], [contenteditable], [data-native-context-menu]')) return;
    const excluded = this.appContextMenuExclude();
    if (excluded && target.closest(excluded)) return;
    const control = target.closest('button, [role="button"], [role="option"], [role="separator"]');
    if (
      control &&
      control !== this.host &&
      this.host.contains(control) &&
      !control.hasAttribute('data-context-menu-target')
    )
      return;
    this.stop?.();
    this.stop = watchTouchContextMenu(event, this.host, request => this.open(request));
  }
}
