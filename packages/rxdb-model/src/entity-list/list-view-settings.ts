import { FixedRowDrag, type FixedRowDragState } from '@aiao/utils';
import { applyPopoverPosition } from '../query-builder/utils/popover-position.js';
import { moveListViewItem } from './list-view.js';

/** 列表配置交互控制器使用的字段顺序与重排回调。 */
export interface ListViewSettingsControllerOptions {
  /** 当前字段序列，顺序与面板中的字段行一致。 */
  fields: () => readonly string[];
  /** 提交字段的新顺序。 */
  onReorder: (fields: string[]) => void;
  /** 定位由外部弹层接管时，关闭内部的 DOM 弹层监听。 */
  positionPopover?: boolean;
}

const FIELD_ROW_HEIGHT = 40;

type FieldDragPreview = { list: HTMLElement; position: string; element: HTMLDivElement };

/** 三框架共用的列表配置弹层定位、指针拖拽与键盘重排。 */
export class ListViewSettingsController {
  readonly #root: HTMLElement;
  readonly #options: ListViewSettingsControllerOptions;
  readonly #drag: FixedRowDrag<string>;
  #popover: HTMLElement | null = null;
  #preview: FieldDragPreview | undefined;

  constructor(root: HTMLElement, options: ListViewSettingsControllerOptions) {
    this.#root = root;
    this.#options = options;
    this.#drag = new FixedRowDrag({
      rowHeight: FIELD_ROW_HEIGHT,
      scrollElement: () => this.#list().parentElement!,
      listElement: () => this.#list(),
      ids: options.fields,
      onChange: state => this.#showDrag(state),
      onDrop: ({ ids, fromIndex, toIndex }) => {
        if (fromIndex === toIndex) return;
        const reordered = [...ids];
        reordered.splice(toIndex, 0, ...reordered.splice(fromIndex, 1));
        options.onReorder(reordered);
      }
    });
    if (options.positionPopover !== false) {
      root.addEventListener('toggle', this.#onToggle, true);
      window.addEventListener('resize', this.#position);
      window.addEventListener('scroll', this.#position, true);
    }
    root.addEventListener('pointerdown', this.#onPointerDown);
    root.addEventListener('keydown', this.#onKeydown);
  }

  /** 释放弹层与拖拽监听，取消尚未提交的拖拽。 */
  dispose(): void {
    this.#drag.dispose();
    this.#popover = null;
    this.#root.removeEventListener('toggle', this.#onToggle, true);
    this.#root.removeEventListener('pointerdown', this.#onPointerDown);
    this.#root.removeEventListener('keydown', this.#onKeydown);
    window.removeEventListener('resize', this.#position);
    window.removeEventListener('scroll', this.#position, true);
  }

  /** 弹层关闭时丢弃尚未提交的拖拽。 */
  cancelDrag(): void {
    this.#drag.cancel();
  }

  readonly #position = (): void => {
    const panel = this.#popover;
    if (!panel) return;
    const trigger = panel.previousElementSibling as HTMLElement;
    const rect = trigger.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    const available = below > 120 ? below : rect.top;
    panel.style.maxHeight = `${Math.max(0, Math.min(window.innerHeight * 0.6, available - 12))}px`;
    applyPopoverPosition(panel, rect, 4);
  };

  readonly #onToggle = (event: Event): void => {
    const panel = event.target as HTMLElement;
    if (!panel.hasAttribute('data-list-view-popover')) return;
    if ((event as ToggleEvent).newState === 'open') {
      this.#popover = panel;
      this.#position();
      return;
    }
    if (this.#popover !== panel) return;
    this.cancelDrag();
    this.#popover = null;
  };

  readonly #onPointerDown = (event: PointerEvent): void => {
    const handle = (event.target as HTMLElement).closest<HTMLElement>('[data-list-view-drag]');
    if (!handle) return;
    const index = this.#options.fields().indexOf(handle.dataset['listViewDrag']!);
    this.#drag.start(event, index);
  };

  readonly #onKeydown = (event: KeyboardEvent): void => {
    const handle = (event.target as HTMLElement).closest<HTMLElement>('[data-list-view-drag]');
    if (!handle || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    event.preventDefault();
    const fields = this.#options.fields();
    const index = fields.indexOf(handle.dataset['listViewDrag']!);
    this.#options.onReorder(moveListViewItem(fields, index, event.key === 'ArrowUp' ? -1 : 1));
  };

  #list(): HTMLElement {
    return this.#root.querySelector<HTMLElement>('[data-list-view-fields]')!;
  }

  #showDrag(state: FixedRowDragState | null): void {
    if (!state) {
      this.#clearPreview();
      return;
    }
    const preview = (this.#preview ??= this.#mountPreview());
    preview.element.style.top = `${state.overIndex * FIELD_ROW_HEIGHT}px`;
    const { fromIndex, overIndex } = state;
    const direction = Math.sign(overIndex - fromIndex);
    const first = Math.min(fromIndex, overIndex);
    const last = Math.max(fromIndex, overIndex);
    preview.list.querySelectorAll<HTMLElement>('[data-list-view-field]').forEach((row, index) => {
      row.toggleAttribute('data-dragging', index === fromIndex);
      row.style.translate =
        index >= first && index <= last && index !== fromIndex ? `0 ${-direction * FIELD_ROW_HEIGHT}px` : '';
    });
  }

  #mountPreview(): FieldDragPreview {
    const list = this.#list();
    const position = list.style.position;
    const element = list.ownerDocument.createElement('div');
    element.setAttribute('data-rxdb-drop-placeholder', '');
    element.setAttribute('aria-hidden', 'true');
    Object.assign(element.style, {
      position: 'absolute',
      insetInline: '0',
      height: `${FIELD_ROW_HEIGHT}px`,
      pointerEvents: 'none',
      boxSizing: 'border-box',
      border: '1px dashed var(--color-primary, Highlight)',
      borderRadius: '4px',
      background: 'color-mix(in srgb, var(--color-primary, Highlight) 12%, var(--color-base-100, Canvas))'
    });
    list.style.position = 'relative';
    list.append(element);
    return { list, position, element };
  }

  #clearPreview(): void {
    if (!this.#preview) return;
    const { list, position, element } = this.#preview;
    this.#preview = undefined;
    element.remove();
    list.style.position = position;
    list.querySelectorAll<HTMLElement>('[data-list-view-field]').forEach(row => {
      row.removeAttribute('data-dragging');
      row.style.translate = '';
    });
  }
}
