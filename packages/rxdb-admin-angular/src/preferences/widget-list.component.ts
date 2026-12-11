import {
  bindSortableList,
  moveVisibleWidget,
  toggleWidgetHidden,
  visibleWidgets,
  type WidgetKey
} from '@aiao/rxdb-admin';
import { ChangeDetectionStrategy, Component, computed, effect, ElementRef, viewChild } from '@angular/core';
import { LucideDynamicIcon, LucideEye, LucideEyeOff, LucideGripVertical } from '@lucide/angular';
import { Button } from '@ui-sdk/angular/button';
import { injectAdminShell, injectAdminStore, injectAdminText } from '../context';

/**
 * 顶栏部件的顺序与显隐：拖拽（与页签栏同样的占位与让位动画）或上下方向键调整顺序，眼睛按钮切换显隐
 * （设置入口与登记为不可隐藏的自定义部件不可隐藏）。
 */
@Component({
  selector: 'rxdb-admin-widget-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Button, LucideDynamicIcon],
  host: { style: 'display: contents' },
  templateUrl: './widget-list.component.html'
})
export class AdminWidgetListComponent {
  readonly #shell = injectAdminShell();
  readonly #textRevision = injectAdminStore(this.#shell.text);

  private readonly list = viewChild<ElementRef<HTMLUListElement>>('list');

  protected readonly t = injectAdminText();
  protected readonly prefs = injectAdminStore(this.#shell.preferences);
  protected readonly widget = computed(() => this.prefs().widget);
  protected readonly visible = computed(() => visibleWidgets(this.widget()));
  protected readonly hidden = computed(() => {
    const { order, hidden } = this.widget();
    return order.filter(key => hidden.includes(key));
  });
  /** 不可隐藏的部件：设置入口与登记时标记为不可隐藏的自定义部件。 */
  protected readonly pinned = this.#shell.widgetCatalog.pinned;
  protected readonly Eye = LucideEye;
  protected readonly EyeOff = LucideEyeOff;
  protected readonly GripVertical = LucideGripVertical;

  constructor() {
    effect(onCleanup => {
      const list = this.list()?.nativeElement;
      if (list) onCleanup(this.#bindDrag(list));
    });
  }

  /**
   * 部件在偏好里的名称：内置部件按当前语言翻译，自定义部件取登记的名称；读文案修订号使语言切换后重新渲染。
   * @param key - 部件键。
   * @returns 已翻译的名称。
   */
  protected label(key: WidgetKey): string {
    this.#textRevision();
    return this.#shell.widgetInfo(key).label;
  }

  /**
   * 不可隐藏部件的显隐按钮提示：设置入口有专门的说明，其余不可隐藏的部件用通用说明。
   * @param key - 部件键。
   * @returns 提示文案；可以隐藏的部件不带提示。
   */
  protected pinnedTitle(key: WidgetKey): string | null {
    if (!this.pinned.includes(key)) return null;
    return this.t(key === 'preferences' ? 'prefs.widgets.pinned' : 'prefs.widgets.pinnedItem');
  }

  protected toggle(key: WidgetKey): void {
    this.#shell.preferences.setPath('widget.hidden', toggleWidgetHidden(this.widget().hidden, key, this.pinned));
  }

  protected onKeyDown(event: KeyboardEvent, key: WidgetKey): void {
    const delta =
      event.key === 'ArrowUp' ? -1
      : event.key === 'ArrowDown' ? 1
      : 0;
    if (delta === 0 || event.target !== event.currentTarget) return;
    event.preventDefault();
    // 下标按按键那一刻的偏好取，不用渲染时捕获的：连按时上一次重排可能还没渲染完
    const index = this.visible().indexOf(key);
    this.#reorder(index, index + delta);
    requestAnimationFrame(() => document.getElementById(`prefs-widget-${key}`)?.focus());
  }

  /**
   * 给可见部件列表绑定拖放排序：与页签栏共用 `bindSortableList`，被拖行原位留虚线占位、相邻行滑动让位，放下才写入偏好；
   * 拖动期间偏好有任何变化（比如在别的标签里改了）就撤销预览。
   * @param list - 可见部件列表。
   * @returns 解绑函数。
   */
  #bindDrag(list: HTMLUListElement): () => void {
    return bindSortableList(list, {
      itemSelector: '.admin-widget-row',
      axis: 'y',
      // 拖到最上或最下时指针常常越出列表：在整块部件区（含说明与已隐藏列表）里放手都算
      zone: list.parentElement ?? list,
      enabled: () => true,
      keys: () => this.visible(),
      onReorder: ({ from, to }) => this.#reorder(from, to),
      watch: cancel => this.#shell.preferences.subscribe(() => cancel())
    });
  }

  #reorder(from: number, to: number): void {
    this.#shell.preferences.setPath('widget.order', moveVisibleWidget(this.widget(), from, to));
  }
}
