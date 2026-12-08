import {
  Component,
  ComponentRef,
  DestroyRef,
  OnInit,
  Type,
  ViewContainerRef,
  effect,
  inject,
  input
} from '@angular/core';

import { tabTarget } from '../../services/focus-order';
import { PopoverContent, PopoverEntry, PopoverOptions, PopoverService } from '../../services/popover';
import { Toast } from '../../services/toast';
import { tabbablesIn } from '../../shared/focus-trap';
import { popoverPlacement } from '../../shared/popover-placement';
import { MenuList } from '../../shared/menu-list';

/**
 * 渲染一条弹出层：内容组件作为 `#layer-menu` 的直接子节点插入，
 * 先隐藏测量，再按锚点夹到屏幕内。
 *
 * 键盘（或读屏的「按下」）打开的弹出层（`options.focus`）显示后把焦点交进去：菜单交给第一个可用项，
 * 面板交给第一个可 Tab 的元素（没有就交给面板自己）。面板里 Tab 只在面板内循环——弹出层是浮在桌面上的，
 * Tab 不能漏到下面的窗口；菜单里的 Tab 是「关闭菜单」，由 `MenuList` 处理。
 */
@Component({
  selector: 'app-popover-entry',
  host: { style: 'display: contents' },
  template: ''
})
export class PopoverEntryView implements OnInit {
  private readonly container = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly popover = inject(PopoverService);
  private readonly toast = inject(Toast);

  private node: HTMLElement | null = null;
  readonly entry = input.required<PopoverEntry>();

  constructor() {
    effect(() => {
      if (this.entry().leaving()) this.markLeaving();
    });
  }

  ngOnInit(): void {
    const { content, options } = this.entry();
    if (content.kind === 'menu') {
      this.render(MenuList, content, options);
      return;
    }
    if (typeof content.component === 'object') {
      void content.component.load().then(
        component => this.render(component, content, options),
        () => {
          if (!this.active()) return;
          this.popover.close(true);
          this.toast.show('shell.toast.panelLoadFailed');
        }
      );
      return;
    }
    this.render(content.component, content, options);
  }

  private active(): boolean {
    return !this.destroyRef.destroyed && this.popover.active() === this.entry();
  }

  private render(component: Type<unknown>, content: PopoverContent, options: PopoverOptions): void {
    if (!this.active()) return;
    const ref: ComponentRef<unknown> = this.container.createComponent(component);
    const inputs =
      content.kind === 'menu' ?
        { items: content.items, cls: content.cls, label: options.label ?? '', sheet: Boolean(options.sheetAnchor) }
      : content.inputs;
    Object.entries(inputs).forEach(([name, value]) => ref.setInput(name, value));

    const node = ref.location.nativeElement as HTMLElement;
    this.node = node;
    if (content.kind === 'component') node.addEventListener('keydown', event => this.trap(event, node));
    node.style.visibility = 'hidden';
    requestAnimationFrame(() => {
      if (!this.active()) return;
      if (!options.sheetAnchor) this.position(node, options);
      node.style.visibility = '';
      if (options.focus) this.focusInside(node, options.focus === 'last');
    });
  }

  private position(node: HTMLElement, options: PopoverOptions): void {
    const rect = node.getBoundingClientRect();
    const { left, top } = popoverPlacement(
      { width: rect.width, height: rect.height },
      options,
      { width: innerWidth, height: innerHeight }
    );
    node.style.left = `${left}px`;
    node.style.top = `${top}px`;
    if (options.origin) node.style.transformOrigin = options.origin;
  }

  private markLeaving(): void {
    const node = this.node;
    if (!node) return;
    node.classList.add('out');
    node.setAttribute('aria-hidden', 'true');
    node.style.pointerEvents = 'none';
  }

  private focusInside(node: HTMLElement, last: boolean): void {
    const items = node.querySelectorAll<HTMLElement>('.mi:not(.dis)');
    const tabs = tabbablesIn(node);
    const target =
      last ?
        (items.item(items.length - 1) ?? tabs.at(-1))
      : (items[0] ?? tabs.find(item => item.hasAttribute('data-autofocus')) ?? tabs[0]);
    if (target) target.focus();
    else {
      node.tabIndex = -1;
      node.focus();
    }
  }

  /** 面板里的 Tab 绕在面板内部（到头绕回另一头），不漏到下面的窗口。 */
  private trap(event: KeyboardEvent, node: HTMLElement): void {
    if (event.key !== 'Tab') return;
    const items = tabbablesIn(node);
    const target = tabTarget(items, node.ownerDocument.activeElement as HTMLElement | null, event.shiftKey);
    if (target) {
      event.preventDefault();
      target.focus();
    } else if (items.length === 0) {
      event.preventDefault();
    }
  }
}
