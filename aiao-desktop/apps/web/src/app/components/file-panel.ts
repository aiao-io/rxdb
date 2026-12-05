import { useI18n } from '@aiao/rxdb-i18n-angular';
import { DOCUMENT } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild
} from '@angular/core';

import { FINDER_TAG_LABEL_KEYS } from '../apps/finder/finder-menus';
import { DESKTOP, HOME, displayDiskPath, type DiskPath } from '../disk/disk-path';
import { TAG_COLORS, type TagColor } from '../disk/tags';
import { ActiveFilePanel, FilePanels } from '../services/file-panels';
import { FileSystem, describeDiskError, isLocked } from '../services/file-system';
import { FocusTrap } from '../shared/focus-trap';
import { Icon } from '../shared/icon';
import {
  NavigationKey,
  PanelEntry,
  fileNameProblem,
  moveActive,
  nearestFolder,
  panelEntries,
  pathLabel,
  saveConflict,
  saveName,
  startFolder
} from './file-panel-model';

let serial = 0;

/** `browse`：选位置与文件名；`replace`：目标已存在，等用户确认覆盖。 */
type Phase = 'browse' | 'replace' | 'new-folder';

const FAVORITES = [DESKTOP, [...HOME, 'Documents'], [...HOME, 'Downloads'], HOME, []];
const folderKey = (path: DiskPath): string => path.join('/');
const folderName = (path: DiskPath): string => displayDiskPath(path).at(-1) ?? pathLabel([]);

/**
 * 桌面自己的打开 / 保存面板（ADESK-US-206 阶段 D，`filesystem` 能力）：模态，盖在窗口层上，读的是虚拟磁盘。
 * 应用只能请求，选哪个文件、存到哪里、是否覆盖都由用户在这里决定——应用不能跳过确认，也拿不到面板之外的任何文件。
 *
 * **键盘等效操作**（只用 Tab、方向键、Enter 与 Esc 就能完成选择、确认与取消）：焦点困在面板里（Tab 在面板内循环，沿用桌面浮层的 {@link FocusTrap}：
 * 关闭时焦点还给打开它之前的元素）；
 * 文件列表是一个 `listbox`（一个 Tab 停靠点，条目用 `aria-activedescendant` 指出当前项，所以条目本身不是 Tab 停靠点），
 * 上下方向键与 Home / End 选条目，Enter 进入文件夹或确认文件，右方向键进入文件夹，左方向键与 Backspace 回到上一级；
 * 保存时名字输入框里 Enter 就是保存；目标已存在时出现覆盖确认，默认焦点在「Cancel」（只差大小写的名字也算已存在，
 * 确认覆盖后写到那个已有的节点上，名字用它现在的写法）；
 * Esc 取消（覆盖确认里的 Esc 先退回保存面板）。关闭后把焦点还给发起它的窗口（远程应用交回它的文档）。
 *
 * 超过大小上限的文件禁用选择并写明原因；`accept` 只做显示过滤。
 */
@Component({
  selector: 'app-file-panel',
  imports: [Icon, FocusTrap],
  templateUrl: './file-panel.html',
  styleUrls: ['./file-panel.scss', './save-sheet.scss', './save-sheet-controls.scss'],
  encapsulation: ViewEncapsulation.None,
  host: { style: 'display: contents', '(keydown)': 'keydown($event)' }
})
export class FilePanel {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly disk = inject(FileSystem);
  private readonly panels = inject(FilePanels);
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  private readonly cancelButton = viewChild<ElementRef<HTMLButtonElement>>('cancelButton');
  private readonly auxiliaryCancel = viewChild<ElementRef<HTMLButtonElement>>('auxiliaryCancel');
  private readonly newFolderField = viewChild<ElementRef<HTMLInputElement>>('newFolderField');
  private readonly history = signal<readonly DiskPath[]>([]);
  private readonly historyIndex = signal(-1);
  /** 用户选的文件夹；还没选过就是起始文件夹。 */
  private readonly chosen = signal<DiskPath | null>(null);

  protected readonly i18n = useI18n();
  protected readonly uid = `fp${++serial}`;
  protected readonly request = computed(() => this.panel().request);
  protected readonly isSave = computed(() => this.request().mode === 'save');
  protected readonly sheet = computed(() => this.request().saveSheet);
  protected readonly anchor = computed(() => this.sheet()?.anchor());
  protected readonly expanded = signal(true);
  protected readonly grid = signal(true);
  protected readonly query = signal('');
  protected readonly sort = signal<'name' | 'modified'>('name');
  protected readonly tagOptions = TAG_COLORS;
  protected readonly tagLabelKey = FINDER_TAG_LABEL_KEYS;
  protected readonly tags = signal<readonly TagColor[]>([]);
  protected readonly tagsOpen = signal(false);
  protected readonly extension = linkedSignal(() => this.sheet()?.defaultExtension ?? '');
  protected readonly newFolderName = signal('');
  protected readonly newFolderError = signal<string | null>(null);
  protected readonly creatingFolder = signal(false);
  protected readonly heading = computed(() =>
    this.isSave() ? this.i18n.t('shell.filePanel.save') : this.i18n.t('shell.dock.open')
  );
  protected readonly label = computed(() =>
    this.i18n.t('shell.filePanel.title', { action: this.heading(), name: this.request().app.name })
  );
  protected readonly subtitle = computed(() =>
    this.i18n.t(this.isSave() ? 'shell.filePanel.wantsSave' : 'shell.filePanel.wantsOpen', {
      name: this.request().app.name
    })
  );
  /** 面板此刻所在的文件夹；它被别处删除、改名时退到最近的还在的上级。 */
  protected readonly dir = computed(() => {
    const nodeAt = (path: DiskPath) => this.disk.nodeAt(path);
    return nearestFolder(this.chosen() ?? this.request().initialDir ?? startFolder(nodeAt), nodeAt);
  });
  protected readonly where = computed(() => pathLabel(this.dir()));
  protected readonly currentFolder = computed(() => folderKey(this.dir()));
  protected readonly favorites = computed(() => FAVORITES.filter(path => this.disk.nodeAt(path)?.kind === 'folder'));
  protected readonly locations = computed(() => {
    const dir = this.dir();
    const folders = [...this.favorites(), ...dir.map((_, index) => dir.slice(0, index + 1))];
    return Array.from(new Map(folders.map(path => [folderKey(path), path])).values());
  });
  protected readonly canGoBack = computed(() => this.historyIndex() > 0);
  protected readonly canGoForward = computed(() => this.historyIndex() < this.history().length - 1);
  protected readonly auxiliary = computed(() => this.sheet() && this.phase() !== 'browse');
  protected readonly locked = computed(() => isLocked(this.dir()));
  protected readonly folderKey = folderKey;
  protected readonly folderName = folderName;
  protected readonly folder = computed(() => this.disk.nodeAt(this.dir()));
  protected readonly entries = computed(() => {
    const { mode, accept, maxBytes } = this.request();
    const query = this.query().trim().toLocaleLowerCase();
    const entries = panelEntries(this.folder(), { mode, accept, maxBytes }, this.i18n.t).filter(entry =>
      entry.name.toLocaleLowerCase().includes(query)
    );
    return this.sort() === 'modified' ?
        entries.sort((a, b) => (b.node.date?.getTime() ?? 0) - (a.node.date?.getTime() ?? 0))
      : entries;
  });
  protected readonly activeName = signal<string | null>(null);
  protected readonly activeIndex = computed(() => this.entries().findIndex(entry => entry.name === this.activeName()));
  protected readonly active = computed(() => this.entries()[this.activeIndex()] ?? null);
  protected readonly activeId = computed(() => (this.activeIndex() < 0 ? null : this.rowId(this.activeIndex())));
  protected readonly name = linkedSignal(() => this.request().suggestedName);
  protected readonly phase = signal<Phase>('browse');
  protected readonly proposedName = computed(() => {
    const name = this.name();
    if (!this.sheet() || !name.trim() || name === '.' || name === '..' || name.lastIndexOf('.') > 0) return name;
    return `${name}.${this.extension()}`;
  });
  protected readonly conflict = computed(() => saveConflict(this.folder(), this.proposedName()));
  /** 保存真正写到的名字：覆盖已有文件时是它现在的名字（用户输入的大小写可以不同）。 */
  protected readonly target = computed(() => saveName(this.conflict(), this.proposedName()));
  /** 保存时挡住「Save」的原因（给用户看的一句话）；可以保存为 `null`。 */
  protected readonly problem = computed(() => (this.isSave() ? this.saveProblem() : null));
  protected readonly canConfirm = computed(() => {
    if (this.isSave()) return this.problem() === null;
    const entry = this.active();
    return entry !== null && (entry.folder || !entry.disabled);
  });
  protected readonly confirmLabel = computed(() => {
    if (!this.isSave()) return this.i18n.t('shell.dock.open');
    return this.phase() === 'replace' ? this.i18n.t('shell.filePanel.replace') : this.i18n.t('shell.filePanel.save');
  });

  /** 屏幕上的这个面板。 */
  readonly panel = input.required<ActiveFilePanel>();

  constructor() {
    afterNextRender(() => this.focusFirst());
    inject(DestroyRef).onDestroy(() => {
      const { restoreFocus } = this.panel().request;
      /*
       * 焦点陷阱会把焦点还给面板打开前的元素；远程应用的窗口里那个元素是 iframe 外壳，焦点要进到应用的文档里，
       * 所以等面板的节点离开文档之后再交给发起请求的窗口。队列里还有下一个面板时，焦点归它。
       */
      setTimeout(() => {
        if (!this.panels.current()) restoreFocus?.();
      });
    });
  }

  protected locationIcon(path: DiskPath): string {
    if (!path.length) return 'f-hd';
    if (path === DESKTOP) return 'g-desktop';
    if (path.at(-1) === 'Downloads') return 'g-download';
    return 'g-folder-g';
  }

  protected rowId(index: number): string {
    return `${this.uid}-row-${index}`;
  }

  /** 点选或方向键选中一行；保存面板里选中文件，名字跟着变成它（要覆盖它）。 */
  protected select(entry: PanelEntry): void {
    this.activeName.set(entry.name);
    if (this.isSave() && !entry.folder && !entry.disabled) this.rename(entry.name);
  }

  /** 双击或 Enter：文件夹进入，文件确认。 */
  protected activate(entry: PanelEntry): void {
    this.select(entry);
    if (entry.folder) this.enter(entry);
    else if (!entry.disabled) this.confirm();
  }

  protected rename(value: string): void {
    this.name.set(value);
    this.phase.set('browse');
    const sheet = this.sheet();
    if (!sheet || value.lastIndexOf('.') < 1 || value.endsWith('.')) return;
    const ext = value.slice(value.lastIndexOf('.') + 1).toLowerCase();
    const matching = sheet.formats.find(
      ({ extension }) => extension === ext || (extension === 'html' && ext === 'htm')
    );
    this.extension.set(matching?.extension ?? sheet.formats[0].extension);
  }

  protected changeFormat(extension: string): void {
    const name = this.name();
    const dot = name.lastIndexOf('.');
    this.extension.set(extension);
    if (dot > 0) this.name.set(`${name.slice(0, dot)}.${extension}`);
  }

  protected openLocation(key: string): void {
    const path = this.locations().find(location => folderKey(location) === key);
    if (path) this.navigate(path);
  }

  protected navigate(path: DiskPath, selected: string | null = null): void {
    const current = this.dir();
    if (folderKey(path) === folderKey(current)) return;
    const index = this.historyIndex();
    const history = index === -1 ? [current] : this.history().slice(0, index + 1);
    this.history.set([...history, path]);
    this.historyIndex.set(history.length);
    this.setDirectory(path, selected);
  }

  protected travel(step: number): void {
    const index = this.historyIndex() + step;
    const path = this.history()[index];
    if (!path) return;
    this.historyIndex.set(index);
    this.setDirectory(path);
  }

  protected closeTagsOnBlur(control: HTMLElement, event: FocusEvent): void {
    if (event.relatedTarget instanceof Node && control.contains(event.relatedTarget)) return;
    this.tagsOpen.set(false);
  }

  protected toggleTag(tag: TagColor): void {
    this.tags.update(tags => (tags.includes(tag) ? tags.filter(value => value !== tag) : [...tags, tag]));
  }

  protected requestNewFolder(): void {
    this.newFolderError.set(null);
    this.newFolderName.set(this.i18n.t('apps.finder.untitledFolder'));
    this.phase.set('new-folder');
    afterNextRender(
      () => {
        const field = this.newFolderField()?.nativeElement;
        field?.focus();
        field?.select();
      },
      { injector: this.injector }
    );
  }

  protected async createFolder(): Promise<void> {
    const name = this.newFolderName();
    const dir = this.dir();
    const invalid = fileNameProblem(name, this.request().nameLength, this.i18n.t);
    this.newFolderError.set(invalid);
    if (invalid || this.creatingFolder() || this.locked()) return;
    this.creatingFolder.set(true);
    try {
      await this.disk.newFolder(dir, name);
      this.navigate([...dir, name]);
      afterNextRender(() => this.field()?.nativeElement.focus(), { injector: this.injector });
    } catch (error) {
      this.newFolderError.set(describeDiskError(error));
    } finally {
      this.creatingFolder.set(false);
    }
  }

  protected up(): void {
    const dir = this.dir();
    if (dir.length === 0) return;
    this.navigate(dir.slice(0, -1), dir.at(-1));
  }

  /** 「Open」/「Save」/「Replace」：打开选定的文件（选的是文件夹就进入）；保存时目标已存在先请用户确认覆盖。 */
  protected confirm(): void {
    if (!this.canConfirm()) return;
    const panel = this.panel();
    if (!this.isSave()) {
      const entry = this.active();
      if (entry?.folder) this.enter(entry);
      else if (entry) panel.submit({ kind: 'open', path: [...this.dir(), entry.name] });
      return;
    }
    const replace = this.conflict().kind === 'file';
    if (replace && this.phase() === 'browse') {
      this.phase.set('replace');
      /* 默认按钮是「Cancel」：连按两次 Enter 不会替用户覆盖文件。 */
      afterNextRender(() => (this.auxiliaryCancel() ?? this.cancelButton())?.nativeElement.focus(), {
        injector: this.injector
      });
      return;
    }
    const selection = { kind: 'save', dir: this.dir(), name: this.target(), replace } as const;
    panel.submit(this.tags().length ? { ...selection, tags: this.tags() } : selection);
  }

  /** 「Cancel」与 Esc：覆盖确认里先退回保存面板，否则取消整个面板。 */
  protected dismiss(): void {
    if (this.creatingFolder()) return;
    if (this.phase() !== 'browse') {
      this.phase.set('browse');
      afterNextRender(() => this.field()?.nativeElement.focus(), { injector: this.injector });
      return;
    }
    this.panel().cancel();
  }

  /** 面板内的键盘：Esc 取消（Tab 的循环归焦点陷阱）；别的按键不再往桌面的全局快捷键传（带 ⌘ / Ctrl 的除外，关窗口之类的快捷键照常）。 */
  protected keydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (this.tagsOpen()) this.tagsOpen.set(false);
      else this.dismiss();
      return;
    }
    if (this.sheet() || (!event.metaKey && !event.ctrlKey)) event.stopPropagation();
  }

  /** 点选一行（事件委托：条目本身不处理事件，列表是唯一的 Tab 停靠点）。 */
  protected pick(event: MouseEvent): void {
    const entry = this.entryAt(event);
    if (entry) this.select(entry);
  }

  /** 双击一行：文件夹进入，文件确认。 */
  protected pickAndOpen(event: MouseEvent): void {
    const entry = this.entryAt(event);
    if (entry) this.activate(entry);
  }

  /** 文件列表的键盘：方向键与 Home / End 选条目，Enter 进入或确认，左右方向键与 Backspace 进出文件夹。 */
  protected listKey(event: KeyboardEvent): void {
    const entry = this.active();
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
      case 'Home':
      case 'End':
        event.preventDefault();
        this.move(event.key);
        break;
      case 'Enter':
        event.preventDefault();
        if (entry) this.activate(entry);
        break;
      case 'ArrowRight':
        if (entry?.folder) {
          event.preventDefault();
          this.enter(entry);
        }
        break;
      case 'ArrowLeft':
      case 'Backspace':
        event.preventDefault();
        this.up();
        break;
    }
  }

  private enter(entry: PanelEntry): void {
    this.navigate([...this.dir(), entry.name]);
  }

  private setDirectory(path: DiskPath, selected: string | null = null): void {
    this.chosen.set(path);
    this.activeName.set(selected);
    this.query.set('');
    this.phase.set('browse');
  }

  private move(key: NavigationKey): void {
    const entries = this.entries();
    const index = moveActive(entries.length, this.activeIndex(), key);
    const entry = entries[index];
    if (!entry) return;
    this.select(entry);
    this.document.getElementById(this.rowId(index))?.scrollIntoView({ block: 'nearest' });
  }

  private saveProblem(): string | null {
    const name = this.proposedName();
    if (this.locked()) return this.i18n.t('shell.filePanel.permissionDenied');
    const invalid = fileNameProblem(name, this.request().nameLength, this.i18n.t);
    if (invalid) return invalid;
    const conflict = this.conflict();
    if (conflict.kind === 'folder') return this.i18n.t('shell.filePanel.folderExists', { name: conflict.name });
    if (conflict.kind === 'package') return this.i18n.t('shell.filePanel.appCannotReplace', { name: conflict.name });
    return null;
  }

  /** 打开面板先把焦点放在文件列表上，保存面板放在名字输入框里（选中不含扩展名的部分）。 */
  private focusFirst(): void {
    const field = this.field()?.nativeElement;
    if (!field) {
      this.list()?.nativeElement.focus();
      return;
    }
    field.focus();
    const dot = field.value.lastIndexOf('.');
    field.setSelectionRange(0, dot > 0 ? dot : field.value.length);
  }

  private entryAt(event: Event): PanelEntry | undefined {
    const row = (event.target as Element).closest<HTMLElement>('[data-fp-entry]');
    return this.entries().find(entry => entry.name === row?.dataset['name']);
  }
}
