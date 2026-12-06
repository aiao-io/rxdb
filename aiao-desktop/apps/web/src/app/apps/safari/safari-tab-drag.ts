import { DestroyRef, Directive, ElementRef, Injector, Renderer2, afterNextRender, inject, output } from '@angular/core';

import { clamp } from '../../shared/format';
import { cancelPendingTouchContextMenu } from '../../shared/touch-context-menu';

export type TabReorder = readonly [from: number, insertion: number];

interface TabSlot {
  readonly element: HTMLElement;
  readonly left: number;
}

interface TabDrag {
  readonly pointerId: number;
  readonly startX: number;
  readonly scrollLeft: number;
  readonly groupStart: number;
  readonly slots: readonly TabSlot[];
  readonly from: number;
  to: number;
  moving: boolean;
}

@Directive({
  selector: '[appSafariTabDrag]',
  host: {
    '(pointerdown)': 'start($event)',
    '(pointermove)': 'move($event)',
    '(pointerup)': 'drop($event)',
    '(pointercancel)': 'cancel($event)',
    '(document:lostpointercapture)': 'cancel($event)'
  }
})
export class SafariTabDrag {
  private readonly strip = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private drag: TabDrag | undefined;
  private ignoreClick = false;
  readonly reorder = output<TabReorder>();

  constructor() {
    const unlisten = inject(Renderer2).listen(this.strip, 'click', (event: MouseEvent) => this.filterClick(event), {
      capture: true
    });
    inject(DestroyRef).onDestroy(unlisten);
  }

  protected start(event: PointerEvent): void {
    if (!event.isPrimary || event.button !== 0 || this.drag) return;
    this.ignoreClick = false;
    const target = event.target as HTMLElement;
    const tab = target.closest<HTMLElement>('.sf-tab');
    if (!tab || target.closest('.x')) return;
    const tabs = [...this.strip.querySelectorAll<HTMLElement>('.sf-tab')];
    const pinned = tab.hasAttribute('data-pinned');
    const group = tabs.filter(element => element.hasAttribute('data-pinned') === pinned);
    if (group.length < 2) return;
    for (const element of group) element.getAnimations().forEach(animation => animation.cancel());
    const from = group.indexOf(tab);
    this.drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      scrollLeft: this.strip.scrollLeft,
      groupStart: tabs.indexOf(group[0]),
      slots: group.map(element => ({ element, left: element.getBoundingClientRect().left })),
      from,
      to: from,
      moving: false
    };
    tab.setPointerCapture(event.pointerId);
  }

  protected move(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const distance = event.clientX - drag.startX + this.strip.scrollLeft - drag.scrollLeft;
    if (!drag.moving && Math.abs(distance) < 5) return;
    const source = drag.slots[drag.from];
    if (!drag.moving) {
      cancelPendingTouchContextMenu(this.strip.ownerDocument);
      drag.moving = true;
      this.strip.classList.add('is-reordering');
      source.element.classList.add('is-dragging');
    }
    const x = clamp(source.left + distance, drag.slots[0].left, drag.slots[drag.slots.length - 1].left);
    source.element.style.setProperty('--sf-tab-offset', `${x - source.left}px`);
    const to = Math.max(
      0,
      drag.slots.findLastIndex((slot, i, all) => i > 0 && x >= (all[i - 1].left + slot.left) / 2)
    );
    if (drag.to === to) return;
    drag.to = to;
    drag.slots.forEach(({ element, left }, i) => {
      if (i === drag.from) return;
      const slot =
        i > drag.from && i <= to ? i - 1
        : i < drag.from && i >= to ? i + 1
        : i;
      element.style.setProperty('--sf-tab-offset', `${drag.slots[slot].left - left}px`);
    });
  }

  protected drop(event: PointerEvent): void {
    const { left, right, top, bottom } = this.strip.getBoundingClientRect();
    const inside = event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom;
    this.finish(event.pointerId, inside);
  }

  protected cancel(event: PointerEvent): void {
    this.finish(event.pointerId, false);
  }

  private finish(pointerId: number, commit: boolean): void {
    const drag = this.drag;
    if (!drag || pointerId !== drag.pointerId) return;
    this.drag = undefined;
    if (!drag.moving) return;
    this.ignoreClick = true;
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const positions = reduceMotion ? [] : drag.slots.map(({ element }) => element.getBoundingClientRect().left);
    this.strip.classList.remove('is-reordering');
    drag.slots[drag.from].element.classList.remove('is-dragging');
    drag.slots.forEach(({ element }) => element.style.removeProperty('--sf-tab-offset'));
    if (commit && drag.from !== drag.to && this.sameSlots(drag)) {
      const insertion = drag.to > drag.from ? drag.to + 1 : drag.to;
      this.reorder.emit([drag.groupStart + drag.from, drag.groupStart + insertion]);
    }
    if (!reduceMotion) {
      afterNextRender({ mixedReadWrite: () => this.settle(drag.slots, positions) }, { injector: this.injector });
    }
  }

  private sameSlots(drag: TabDrag): boolean {
    return drag.slots.every(({ element }, i) => this.strip.children[drag.groupStart + i] === element);
  }

  private settle(slots: readonly TabSlot[], positions: readonly number[]): void {
    if (this.drag) return;
    const offsets = slots.map(({ element }, i) => positions[i] - element.getBoundingClientRect().left);
    slots.forEach(({ element }, i) => {
      if (Math.abs(offsets[i]) < 0.5) return;
      element.animate([{ transform: `translateX(${offsets[i]}px)` }, { transform: 'none' }], {
        duration: 180,
        easing: 'cubic-bezier(0.23, 1, 0.32, 1)'
      });
    });
  }

  private filterClick(event: MouseEvent): void {
    if (!this.ignoreClick || event.detail === 0) return;
    this.ignoreClick = false;
    event.stopPropagation();
  }
}
