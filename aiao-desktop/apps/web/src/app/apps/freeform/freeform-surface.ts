import { useI18n } from '@aiao/rxdb-i18n-angular';
import {
  Component,
  DestroyRef,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';
import { PlaitBoardComponent, type OnChangeData } from '@plait/angular-board';
import { BoardCreationMode, setCreationMode, withGroup } from '@plait/common';
import {
  BoardTransforms,
  CoreTransforms,
  PlaitBoard,
  PlaitElement,
  PlaitHistoryBoard,
  PlaitPointerType,
  ThemeColorMode,
  Transforms,
  deleteFragment,
  getSelectedElements,
  isMainPointer,
  toHostPoint,
  toImage,
  toViewBoxPoint,
  type PlaitI18nBoard,
  type Viewport
} from '@plait/core';
import { ArrowLineShape, BasicShapes, DrawI18nKey, DrawTransforms, createGeometryElement, withDraw } from '@plait/draw';
import {
  MindI18nKey,
  MindPointerType,
  MindThemeColors,
  MindTransforms,
  getSelectedMindElements,
  withMind,
  type PlaitMindBoard
} from '@plait/mind';

import { ERASER, PEN } from './drawnix/freehand';
import { withFreehand } from './drawnix/with-freehand';
import { boardImageTooLarge, withFreeformImageLimit, withFreeformImages } from './freeform-images';
import { FREEFORM_TOOL_SHORTCUTS } from './freeform-shortcuts';

const INITIAL_VIEWPORT: Viewport = { zoom: 1, origination: [0, 0] };

const PLAIT_MESSAGES: Readonly<Partial<Record<string, string>>> = {
  [MindI18nKey.mindCentralText]: 'apps.freeform.centralTopic',
  [MindI18nKey.abstractNodeText]: 'apps.freeform.mindSummary',
  [DrawI18nKey.geometryText]: 'apps.freeform.defaultText',
  [DrawI18nKey.lineText]: 'apps.freeform.defaultText'
};

@Component({
  selector: 'app-freeform-surface',
  imports: [PlaitBoardComponent],
  template: `
    <plait-board
      [plaitOptions]="options()"
      [plaitPlugins]="plugins"
      [plaitTheme]="theme()"
      [plaitValue]="source()"
      [plaitViewport]="viewport"
      (change)="onBoardChange($event)"
      (initialized)="initialize($event)"
      (keydown)="canvasKey($event)"
    />
  `,
  host: { 'data-ff': '', '[attr.inert]': "locked() ? '' : null" },
  styleUrl: './freeform-surface.scss',
  encapsulation: ViewEncapsulation.None
})
export class FreeformSurface {
  private readonly destroy = inject(DestroyRef);
  private readonly i18n = useI18n();
  private readonly board = signal<PlaitBoard | null>(null);
  private readonly boardView = viewChild(PlaitBoardComponent);
  private clearCommitted = false;
  protected readonly viewport = INITIAL_VIEWPORT;
  protected readonly options = computed(() => ({
    hideScrollbar: true,
    disabledScrollOnNonFocus: false,
    themeColors: MindThemeColors,
    readonly: this.locked()
  }));
  protected readonly plugins = [
    withDraw,
    withGroup,
    withMind,
    withFreeformImages,
    (board: PlaitBoard) => withFreehand(board, this.penColor),
    (board: PlaitBoard) => withFreeformImageLimit(board, file => this.imageRejected.emit(file))
  ];
  protected readonly source = computed(() => structuredClone(this.elements()));
  protected readonly theme = computed(() => ({
    themeColorMode: this.dark() ? ThemeColorMode.dark : ThemeColorMode.default
  }));

  readonly elements = input.required<PlaitElement[]>();
  readonly label = input.required<string>();
  readonly dark = input(false);
  readonly locked = input(false);
  readonly changed = output<PlaitElement[]>();
  /** 插入或粘贴的图片超过上限，没有放进画板。 */
  readonly imageRejected = output<File>();
  readonly ready = computed(() => !!this.board());
  readonly zoom = signal(1);
  readonly history = signal({ undo: false, redo: false });
  readonly pointer = signal<string>(PEN);
  readonly penColor = signal<string | null>(null);
  readonly selectionCount = signal(0);
  readonly canAddMindBranch = signal(false);

  constructor() {
    effect(() => {
      const board = this.board();
      const theme = this.theme();
      if (!board) return;
      PlaitBoard.getViewportContainer(board).setAttribute('aria-label', this.label());
      if (board.theme.themeColorMode !== theme.themeColorMode) {
        board.apply({ type: 'set_theme', properties: board.theme, newProperties: theme });
      }
    });
  }

  choose(pointer: string): void {
    const board = this.board();
    if (!board) return;
    this.setPointer(board, pointer);
    PlaitBoard.getViewportContainer(board).focus({ preventScroll: true });
  }

  select(): void {
    this.choose(PlaitPointerType.selection);
  }

  hand(): void {
    this.choose(PlaitPointerType.hand);
  }

  pen(color = this.penColor()): void {
    this.penColor.set(color);
    this.choose(PEN);
  }

  erase(): void {
    this.choose(ERASER);
  }

  text(): void {
    this.choose(BasicShapes.text);
  }

  mind(): void {
    this.choose(MindPointerType.mind);
  }

  addMindBranch(): void {
    const board = this.board();
    if (!board) return;
    const [topic] = getSelectedMindElements(board);
    if (topic) MindTransforms.insertChildNode(board as PlaitMindBoard, topic);
  }

  connector(): void {
    this.choose(ArrowLineShape.straight);
  }

  sticky(): void {
    const board = this.board();
    if (!board) return;
    const [x, y] = this.center(board);
    const note = createGeometryElement(
      BasicShapes.rectangle,
      [
        [x - 75, y - 75],
        [x + 75, y + 75]
      ],
      '',
      {
        fill: '#fff2a6',
        strokeColor: '#d7b968',
        strokeWidth: 1
      }
    );
    Transforms.insertNode(board, note, [board.children.length]);
    this.select();
  }

  async image(file: File): Promise<void> {
    const board = this.board();
    if (!board) return;
    if (boardImageTooLarge(file)) return this.imageRejected.emit(file);
    const url = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
    const image = new Image();
    image.src = url;
    await image.decode();
    if (board !== this.board() || !PlaitBoard.isAlive(board)) return;
    const scale = Math.min(1, 320 / Math.max(image.width, image.height));
    const width = image.width * scale;
    const height = image.height * scale;
    const [x, y] = this.center(board);
    DrawTransforms.insertImage(board, { url, width, height }, [x - width / 2, y - height / 2]);
    this.select();
  }

  setZoom(zoom: number): void {
    const board = this.board();
    if (board) BoardTransforms.updateZoom(board, zoom);
  }

  fit(): void {
    const board = this.board();
    if (board?.children.length) BoardTransforms.fitViewport(board);
  }

  edit(operation: 'undo' | 'redo'): void {
    const board = this.board();
    if (!board) return;
    board[operation]();
    PlaitBoard.getViewportContainer(board).focus({ preventScroll: true });
  }

  deleteSelection(): void {
    const board = this.board();
    if (!board || PlaitBoard.hasBeenTextEditing(board)) return;
    const [first] = getSelectedElements(board);
    if (!first) return;
    const [index] = PlaitBoard.findPath(board, first);
    const order = [...board.children.slice(index), ...board.children.slice(0, index).reverse()].map(
      element => element.id
    );
    PlaitHistoryBoard.setSplittingOnce(board, true);
    deleteFragment(board);
    queueMicrotask(() => this.focusAfterDelete(board, order));
  }

  selectAll(): void {
    const board = this.board();
    if (!board || !board.children.length) return;
    this.select();
    Transforms.addSelectionWithTemporaryElements(board, [...board.children]);
  }

  clearSavedBoard(): void {
    const board = this.board();
    if (!board?.children.length) return;
    this.clearCommitted = true;
    PlaitHistoryBoard.setSplittingOnce(board, true);
    CoreTransforms.removeElements(board, board.children);
  }

  exportPng(): Promise<string | undefined> {
    const board = this.board();
    return board ? toImage(board, { padding: 20, ratio: 2, fillStyle: '#ffffff' }) : Promise.resolve(undefined);
  }

  protected initialize(board: PlaitBoard): void {
    const viewport = PlaitBoard.getViewportContainer(board);
    viewport.tabIndex = 0;
    viewport.setAttribute('role', 'region');
    (board as PlaitI18nBoard).getI18nValue = key => {
      const message = PLAIT_MESSAGES[key];
      return message ? this.i18n.t(message) : null;
    };
    const pointerDown = board.pointerDown;
    board.pointerDown = event => {
      if (isMainPointer(event)) PlaitHistoryBoard.setSplittingOnce(board, true);
      pointerDown(event);
    };
    this.registerShortcuts(board);
    queueMicrotask(() => {
      if (this.destroy.destroyed || !PlaitBoard.isAlive(board)) return;
      this.board.set(board);
      this.setPointer(board, this.pointer());
      this.syncView(board);
    });
  }

  protected onBoardChange(change: OnChangeData): void {
    const board = this.board();
    if (!board) return;
    this.syncView(board);
    const changed = change.operations.some(
      operation =>
        operation.type === 'insert_node' ||
        operation.type === 'remove_node' ||
        operation.type === 'set_node' ||
        operation.type === 'move_node'
    );
    if (!changed) return;
    // 清空已由确认流程先写入 SQLite，撤销或重做仍走常规保存。
    const alreadySaved = this.clearCommitted && change.children.length === 0;
    this.clearCommitted = false;
    if (!alreadySaved) this.changed.emit(structuredClone(change.children));
  }

  protected canvasKey(event: KeyboardEvent): void {
    const board = this.board();
    if (!board || this.locked()) return;
    const target = event.target;
    if (
      target === PlaitBoard.getViewportContainer(board) ||
      (target instanceof SVGGElement && target.hasAttribute('data-ff-focus'))
    ) {
      this.handleShortcut(board, event);
    }
  }

  private focusAfterDelete(board: PlaitBoard, order: readonly string[]): void {
    if (this.destroy.destroyed || this.board() !== board) return;
    const remaining = new Map(board.children.map(element => [element.id, element]));
    const next =
      getSelectedElements(board).find(PlaitElement.hasMounted) ?? order.map(id => remaining.get(id)).find(Boolean);
    if (!next) {
      PlaitBoard.getViewportContainer(board).focus({ preventScroll: true });
      return;
    }
    this.setPointer(board, PlaitPointerType.selection);
    Transforms.addSelectionWithTemporaryElements(board, [next]);
    const node = PlaitElement.getElementG(next);
    // 对象可在删除后接收程序焦点，Tab 顺序仍由画布和工具栏管理。
    node.setAttribute('tabindex', '-1');
    node.setAttribute('role', 'group');
    node.setAttribute('aria-label', this.i18n.t('apps.freeform.canvasObject'));
    node.setAttribute('data-ff-focus', '');
    node.focus({ preventScroll: true });
  }

  private editKey(board: PlaitBoard, event: KeyboardEvent): void {
    if (event.defaultPrevented || event.isComposing || event.altKey || PlaitBoard.hasBeenTextEditing(board)) return;
    const key = event.key.toLowerCase();
    if (key === 'backspace' || key === 'delete') {
      if (getSelectedElements(board).length) {
        event.preventDefault();
        this.deleteSelection();
      }
      return;
    }
    if (!event.metaKey && !event.ctrlKey) return;
    if (key === 'z' || (key === 'y' && event.ctrlKey && !event.shiftKey)) {
      event.preventDefault();
      this.edit(key === 'y' || event.shiftKey ? 'redo' : 'undo');
    } else if (key === 'a' && !event.shiftKey) {
      event.preventDefault();
      this.selectAll();
    }
  }

  private handleShortcut(board: PlaitBoard, event: KeyboardEvent): void {
    if (event.defaultPrevented || event.isComposing || PlaitBoard.hasBeenTextEditing(board)) return;
    this.editKey(board, event);
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const key = event.key.toLowerCase() as keyof typeof FREEFORM_TOOL_SHORTCUTS;
    if (!Object.hasOwn(FREEFORM_TOOL_SHORTCUTS, key)) return;
    event.preventDefault();
    this.setPointer(board, FREEFORM_TOOL_SHORTCUTS[key].pointer);
  }

  private registerShortcuts(board: PlaitBoard): void {
    const keyDown = board.keyDown;
    board.keyDown = event => {
      if (this.locked()) return;
      if (event.target instanceof Element && event.target.closest('input,textarea,[contenteditable="true"]')) return;
      this.handleShortcut(board, event);
      if (!event.defaultPrevented && !event.isComposing) keyDown(event);
    };
  }

  private syncView(board: PlaitBoard): void {
    const { undos, redos } = board.history;
    this.history.set({ undo: undos.length > 0, redo: redos.length > 0 });
    const selected = getSelectedElements(board);
    this.selectionCount.set(selected.length);
    this.canAddMindBranch.set(selected.length === 1 && getSelectedMindElements(board, selected).length === 1);
    const pointer = PlaitBoard.getPointer(board);
    this.pointer.set(pointer);
    // 拉取连接手柄会短暂切换到肘形线，选择态不启动第二次普通绘制。
    if (pointer === PlaitPointerType.selection) setCreationMode(board, BoardCreationMode.dnd);
    this.zoom.set(board.viewport.zoom);
  }

  private setPointer(board: PlaitBoard, pointer: string): void {
    const selecting = pointer === PlaitPointerType.selection || pointer === PlaitPointerType.hand;
    setCreationMode(board, selecting ? BoardCreationMode.dnd : BoardCreationMode.drawing);
    BoardTransforms.updatePointerType(board, pointer);
    this.pointer.set(pointer);
    this.boardView()?.markForCheck();
  }

  private center(board: PlaitBoard) {
    const { left, top, width, height } = PlaitBoard.getViewportContainer(board).getBoundingClientRect();
    return toViewBoxPoint(board, toHostPoint(board, left + width / 2, top + height / 2));
  }
}
