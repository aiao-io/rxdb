import { useI18n } from '@aiao/rxdb-i18n-angular';
import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild
} from '@angular/core';
import {
  LucideGitFork,
  LucideKeyboard,
  LucideMousePointer2,
  LucideNetwork,
  LucidePenLine,
  LucideRedo2,
  LucideScan,
  LucideShapes,
  LucideStickyNote,
  LucideUndo2
} from '@lucide/angular';
import type { PlaitElement } from '@plait/core';
import { BasicShapes } from '@plait/draw';

import { ALL_ROWS, liveQuery } from '../../data/live-query';
import { localWriteFailureMessage } from '../../data/local-write-error';
import { formatSize } from '../../disk/disk-kinds';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import type { MenuEntry } from '../../services/menu';
import { PopoverService, RETURNS_FOCUS } from '../../services/popover';
import { SystemState } from '../../services/system-state';
import { Toast } from '../../services/toast';
import { CollapsibleSidebar } from '../../shared/collapsible-sidebar';
import { Icon } from '../../shared/icon';
import { TrafficLights } from '../../shared/traffic-lights';
import { FreeformClearPanel } from './freeform-clear';
import { MAX_BOARD_IMAGE_BYTES } from './freeform-images';
import { FreeformLibrary } from './freeform-library';
import { FreeformSave } from './freeform-save';
import { FREEFORM_EDIT_SHORTCUTS, FREEFORM_TOOL_SHORTCUTS } from './freeform-shortcuts';
import { FreeformShortcutsPanel } from './freeform-shortcuts-panel';
import { FreeformSurface } from './freeform-surface';
import { FreeformBoard } from './freeform.entities';

const SECTIONS = [
  { id: 'all', label: 'apps.freeform.allBoards', icon: 'g-gallery' },
  { id: 'recent', label: 'apps.freeform.recents', icon: 'g-clock-a' },
  { id: 'shared', label: 'apps.freeform.shared', icon: 'g-share' },
  { id: 'favorites', label: 'apps.freeform.favorites', icon: 'g-star' }
] as const;

type Section = (typeof SECTIONS)[number]['id'];
interface OpenBoard {
  readonly board: FreeformBoard;
  readonly initialElements: PlaitElement[];
  readonly save: FreeformSave;
}

const PENS = [
  { color: '#1d1d1f', label: 'apps.freeform.penBlack' },
  { color: '#0a84ff', label: 'apps.freeform.penBlue' },
  { color: '#ff375f', label: 'apps.freeform.penPink' },
  { color: '#30d158', label: 'apps.freeform.penGreen' },
  { color: '#ff9f0a', label: 'apps.freeform.penOrange' }
] as const;

@Component({
  selector: 'app-freeform',
  imports: [
    FreeformSurface,
    Icon,
    TrafficLights,
    LucideGitFork,
    LucideKeyboard,
    LucideMousePointer2,
    LucideNetwork,
    LucidePenLine,
    LucideRedo2,
    LucideScan,
    LucideShapes,
    LucideStickyNote,
    LucideUndo2
  ],
  providers: [FreeformLibrary],
  host: { class: 'freeform-window', '[class.ff-dark]': 'dark()' },
  templateUrl: './freeform.html'
})
export class FreeformApp {
  private readonly win = inject(DesktopWindow);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly layoutWidth = signal(this.win.initialBox.width);
  private readonly library = inject(FreeformLibrary);
  private readonly popover = inject(PopoverService);
  private readonly system = inject(SystemState);
  private readonly toast = inject(Toast);
  private readonly boards = liveQuery(
    () => FreeformBoard.findAll({ where: ALL_ROWS, orderBy: [{ field: 'updatedAt', sort: 'desc' }] }),
    [],
    FreeformBoard
  );
  private retryAction: (() => Promise<unknown>) | null = null;

  protected readonly i18n = useI18n();
  protected readonly sections = SECTIONS;
  protected readonly dark = computed(() => this.system.theme() === 'dark');
  protected readonly sidebar = new CollapsibleSidebar(this.layoutWidth, 440);
  protected readonly sidebarId = `${this.win.id}-sidebar`;
  protected readonly dotted = signal(true);
  protected readonly section = signal<Section>('all');
  protected readonly active = signal<OpenBoard | null>(null);
  protected readonly surface = viewChild(FreeformSurface);
  protected readonly elementCount = signal(0);
  protected readonly busy = signal(false);
  protected readonly canvasLocked = signal(false);
  protected readonly actionFailure = signal<unknown>(null);
  protected readonly writing = computed(() => this.active()?.save.saving() ?? false);
  protected readonly ready = computed(() => !!this.surface()?.ready() && !this.canvasLocked());
  protected readonly failure = computed(() => {
    const error = this.active()?.save.failure() ?? this.actionFailure();
    return error === null ? '' : localWriteFailureMessage(error, key => this.i18n.t(key));
  });
  protected readonly canCreateBoard = computed(() => !this.busy() && !this.canvasLocked() && !this.failure());
  protected readonly favoriteBoards = computed(() => this.boards().filter(board => board.favorite));
  protected readonly shelf = computed(() => {
    switch (this.section()) {
      case 'shared':
        return [];
      case 'favorites':
        return this.favoriteBoards();
      default:
        return this.boards();
    }
  });
  protected readonly title = computed(() => {
    const current = this.active();
    return current ?
        this.boardTitle(current.board)
      : this.i18n.t(this.sections.find(section => section.id === this.section())!.label);
  });
  protected readonly zoomPercent = computed(() => Math.round((this.surface()?.zoom() ?? 1) * 100));

  constructor() {
    const destroy = inject(DestroyRef);
    const menus = inject(DesktopMenus);
    afterNextRender({
      read: () => {
        const observer = new ResizeObserver(() => this.layoutWidth.set(this.host.clientWidth));
        observer.observe(this.host);
        destroy.onDestroy(() => observer.disconnect());
      }
    });
    this.win.setMenus(
      computed(() =>
        menus.standard('freeform', {
          [this.i18n.t('shell.menu.sectionFile')]: [
            {
              id: 'new',
              label: this.i18n.t('apps.freeform.newBoard'),
              key: '⌘N',
              alternateKey: '⌃N',
              disabled: !this.canCreateBoard(),
              run: () => void this.create()
            }
          ],
          [this.i18n.t('shell.menu.sectionEdit')]: this.editMenu()
        })
      )
    );
    this.win.confirmClose = () => this.confirmClose();
    effect(() => this.win.hasUnsavedChanges.set(this.writing() || this.active()?.save.failure() != null));
    destroy.onDestroy(() => {
      this.win.confirmClose = null;
      this.win.hasUnsavedChanges.set(false);
    });
    void this.openFirst();
  }

  protected boardTitle(board: FreeformBoard): string {
    return board.title || this.i18n.t('apps.freeform.untitledBoard');
  }

  protected count(id: Section): number {
    if (id === 'shared') return 0;
    return (id === 'favorites' ? this.favoriteBoards() : this.boards()).length;
  }

  protected async openFirst(): Promise<void> {
    await this.run(async () => this.open(await this.library.openFirst()));
  }

  protected async create(): Promise<void> {
    if (!this.canCreateBoard()) return;
    await this.run(async () => {
      this.canvasLocked.set(true);
      try {
        const save = this.active()?.save;
        if (save && !(await save.whenSaved())) return;
        this.open(await this.library.create());
      } finally {
        this.canvasLocked.set(false);
      }
    });
  }

  protected open(board: FreeformBoard): void {
    const save = new FreeformSave(elements => this.library.update(board, { elements }));
    const initialElements = board.elements;
    this.elementCount.set(initialElements.length);
    this.active.set({ board, initialElements, save });
  }

  protected showBoards(section: Section): void {
    if (!this.canNavigate()) return;
    this.section.set(section);
    this.active.set(null);
  }

  protected capture(open: OpenBoard, elements: PlaitElement[]): void {
    this.elementCount.set(elements.length);
    void open.save.capture(elements);
  }

  protected async rename(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const current = this.active();
    const title = input.value.trim();
    if (!current || title === this.boardTitle(current.board)) return;
    await this.run(async () => {
      const saved = await this.library.update(current.board, { title });
      if (this.active() === current) {
        current.board.title = saved.title;
        this.active.set({ ...current });
      }
    });
    input.value = this.title();
  }

  protected shapes(event: MouseEvent): void {
    this.menu(event, 'apps.freeform.insertShape', this.shapeItems());
  }

  protected palette(event: MouseEvent): void {
    this.menu(event, 'apps.freeform.draw', this.penItems());
  }

  protected options(event: MouseEvent): void {
    this.menu(event, 'apps.freeform.options', this.boardOptions(event.currentTarget as HTMLElement));
  }

  protected canvasTools(event: MouseEvent, upload: HTMLInputElement): void {
    this.menu(event, 'apps.freeform.canvasTools', [
      { id: 'select', label: this.i18n.t('apps.freeform.select'), run: () => this.surface()?.select() },
      { id: 'hand', label: this.i18n.t('apps.freeform.hand'), run: () => this.surface()?.hand() },
      { id: 'pen', label: this.i18n.t('apps.freeform.draw'), run: () => this.surface()?.pen() },
      { id: 'palette', label: this.i18n.t('apps.freeform.penColors'), submenu: this.penItems() },
      { id: 'sticky', label: this.i18n.t('apps.freeform.insertSticky'), run: () => this.surface()?.sticky() },
      { id: 'shape', label: this.i18n.t('apps.freeform.insertShape'), submenu: this.shapeItems() },
      { id: 'text', label: this.i18n.t('apps.freeform.insertText'), run: () => this.surface()?.text() },
      { id: 'mind', label: this.i18n.t('apps.freeform.insertMindMap'), run: () => this.surface()?.mind() },
      {
        id: 'media',
        label: this.i18n.t('apps.freeform.insertMedia'),
        disabled: this.busy(),
        run: () => upload.click()
      },
      '-',
      {
        id: 'options',
        label: this.i18n.t('apps.freeform.options'),
        disabled: this.busy(),
        submenu: this.boardOptions(event.currentTarget as HTMLElement)
      }
    ]);
  }

  protected toolHint(key: keyof typeof FREEFORM_TOOL_SHORTCUTS): string {
    return `${this.i18n.t(FREEFORM_TOOL_SHORTCUTS[key].label)} (${key.toUpperCase()})`;
  }

  protected editHint(command: keyof typeof FREEFORM_EDIT_SHORTCUTS): string {
    const { label, keys } = FREEFORM_EDIT_SHORTCUTS[command];
    return `${this.i18n.t(label)} (${keys})`;
  }

  protected showShortcuts(anchor: HTMLElement): void {
    const { right, bottom } = anchor.getBoundingClientRect();
    this.popover.openComponent(FreeformShortcutsPanel, {
      x: right,
      y: bottom + 4,
      right: true,
      origin: 'top right',
      focus: true,
      onClose: reason => {
        if (RETURNS_FOCUS.has(reason)) anchor.focus();
      }
    });
  }

  protected zoomMenu(event: MouseEvent): void {
    this.menu(event, 'apps.freeform.zoom', [
      ...[0.25, 0.5, 0.75, 1, 1.5, 2].map(zoom => ({
        id: String(zoom),
        label: `${zoom * 100}%`,
        checked: this.zoomPercent() === zoom * 100,
        run: () => this.surface()?.setZoom(zoom)
      })),
      '-',
      { id: 'fit', label: this.i18n.t('apps.freeform.zoomFit'), run: () => this.surface()?.fit() }
    ]);
  }

  protected zoomBy(delta: number): void {
    const surface = this.surface();
    surface?.setZoom(surface.zoom() + delta);
  }

  protected imageTooLarge(file: File): void {
    this.toast.show('apps.freeform.imageTooLarge', { name: file.name, size: formatSize(MAX_BOARD_IMAGE_BYTES) });
  }

  protected async addImage(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (file) await this.run(async () => this.surface()?.image(file));
  }

  protected clear(anchor: HTMLElement): void {
    const current = this.active();
    const surface = this.surface();
    if (!current || !surface || this.writing() || !this.elementCount()) return;
    const { left, top, width, height } = anchor.closest('.freeform-window')!.getBoundingClientRect();
    this.popover.openComponent(
      FreeformClearPanel,
      {
        x: left + width / 2 - 150,
        y: top + height / 2 - 70,
        origin: 'top left',
        focus: true,
        onClose: reason => {
          if (RETURNS_FOCUS.has(reason)) anchor.focus();
        }
      },
      {
        count: this.elementCount(),
        clear: () => {
          if (this.canvasLocked() || this.active() !== current) return;
          this.canvasLocked.set(true);
          void current.save
            .clear(() => {
              surface.clearSavedBoard();
              this.elementCount.set(0);
            })
            .finally(() => this.canvasLocked.set(false));
        }
      }
    );
  }

  protected async retry(): Promise<void> {
    const current = this.active();
    if (current?.save.failure() != null) {
      this.canvasLocked.set(true);
      await current.save.retry().finally(() => this.canvasLocked.set(false));
      return;
    }
    if (this.retryAction) await this.run(this.retryAction);
  }

  /** 关窗前等画板写入落盘；写不进去时拦下并提示，同一次失败再关一次才放弃最近的编辑。 */
  private async confirmClose(): Promise<boolean> {
    const save = this.active()?.save;
    if (!save || (await save.confirmClose())) return true;
    this.toast.show('apps.freeform.unsavedClose');
    return false;
  }

  private canNavigate(): boolean {
    return this.canCreateBoard() && !this.writing();
  }

  private async run(action: () => Promise<unknown>): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.actionFailure.set(null);
    this.retryAction = null;
    try {
      await action();
    } catch (error) {
      this.retryAction = action;
      this.actionFailure.set(error);
    } finally {
      this.busy.set(false);
    }
  }

  private async favorite(current: OpenBoard): Promise<void> {
    const favorite = !current.board.favorite;
    await this.run(async () => {
      const saved = await this.library.update(current.board, { favorite });
      current.board.favorite = saved.favorite;
    });
  }

  private async exportPng(): Promise<void> {
    await this.run(async () => {
      const url = await this.surface()?.exportPng();
      if (!url) return;
      const link = document.createElement('a');
      link.href = url;
      link.download = `${this.title()}.png`;
      link.click();
    });
  }

  private shapeItems(): MenuEntry[] {
    const shapes = [
      { id: 'rectangle', ...FREEFORM_TOOL_SHORTCUTS.r, key: 'R' },
      { id: 'round', label: 'apps.freeform.roundRectangle', pointer: BasicShapes.roundRectangle },
      { id: 'circle', ...FREEFORM_TOOL_SHORTCUTS.o, key: 'O' },
      { id: 'triangle', label: 'apps.freeform.triangle', pointer: BasicShapes.triangle },
      { id: 'diamond', label: 'apps.freeform.diamond', pointer: BasicShapes.diamond }
    ];
    return shapes.map(({ pointer, label, ...item }) => ({
      ...item,
      label: this.i18n.t(label),
      run: () => this.surface()?.choose(pointer)
    }));
  }

  private penItems(): MenuEntry[] {
    return [
      ...PENS.map(({ color, label }) => ({
        id: color,
        label: this.i18n.t(label),
        checked: this.surface()?.penColor() === color,
        run: () => this.surface()?.pen(color)
      })),
      '-',
      { id: 'eraser', label: this.i18n.t('apps.freeform.eraser'), key: 'E', run: () => this.surface()?.erase() }
    ];
  }

  private boardOptions(anchor: HTMLElement): MenuEntry[] {
    const current = this.active();
    if (!current) return [];
    return [
      {
        id: 'favorite',
        label: this.i18n.t('apps.freeform.favorite'),
        checked: current.board.favorite,
        run: () => void this.favorite(current)
      },
      {
        id: 'export',
        label: this.i18n.t('apps.freeform.exportPng'),
        disabled: !this.elementCount(),
        run: () => void this.exportPng()
      },
      '-',
      {
        id: 'clear',
        label: this.i18n.t('apps.freeform.clearBoard'),
        disabled: !this.elementCount() || this.writing(),
        run: () => this.clear(anchor)
      }
    ];
  }

  private menu(event: MouseEvent, label: string, items: readonly MenuEntry[]): void {
    this.popover.menuUnder(event.currentTarget as Element, items, {
      keyboard: event.detail === 0,
      label: this.i18n.t(label)
    });
  }

  private editMenu(): MenuEntry[] {
    const surface = this.surface();
    const history = surface?.history();
    return [
      {
        id: 'u',
        label: this.i18n.t('shell.menu.undo'),
        key: '⌘Z',
        disabled: !this.ready() || !history?.undo,
        run: () => surface?.edit('undo')
      },
      {
        id: 'r',
        label: this.i18n.t('shell.menu.redo'),
        key: '⇧⌘Z',
        alternateKey: '⌃Y',
        disabled: !this.ready() || !history?.redo,
        run: () => surface?.edit('redo')
      },
      '-',
      {
        id: 'x',
        label: this.i18n.t('shell.menu.cut'),
        key: '⌘X',
        run: () => {
          document.execCommand('cut');
        }
      },
      {
        id: 'c',
        label: this.i18n.t('shell.menu.copy'),
        key: '⌘C',
        run: () => {
          document.execCommand('copy');
        }
      },
      {
        id: 'v',
        label: this.i18n.t('shell.menu.paste'),
        key: '⌘V',
        run: () => {
          document.execCommand('paste');
        }
      },
      {
        id: 'a',
        label: this.i18n.t('shell.menu.selectAll'),
        key: '⌘A',
        disabled: !this.ready(),
        run: () => surface?.selectAll()
      }
    ];
  }
}
