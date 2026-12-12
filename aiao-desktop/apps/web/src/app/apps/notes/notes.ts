import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild
} from '@angular/core';

import type { Editor } from '@tiptap/core';

import { useI18n } from '@aiao/rxdb-i18n-angular';

import { DesktopData } from '../../data/desktop-data';
import { ALL_ROWS, liveQuery } from '../../data/live-query';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { isMenuCommand, type MenuEntry } from '../../services/menu';
import { PopoverService, RETURNS_FOCUS } from '../../services/popover';
import { WindowManager } from '../../services/window-manager';
import { ContextMenuTrigger } from '../../shared/context-menu-trigger';
import { Icon } from '../../shared/icon';
import { ResizableSidebar } from '../../shared/resizable-sidebar';
import type { ContextMenuRequest } from '../../shared/touch-context-menu';
import { TrafficLights } from '../../shared/traffic-lights';
import {
  NoteDocument,
  NoteSaveError,
  NoteSnapshot,
  NoteWrite,
  noteFailureMessage,
  sameNoteContent
} from './note-document';
import { createNoteEditor, readNoteEditor, updateNoteEditor } from './note-editor';
import { NoteFolderEditor } from './note-folder-editor';
import {
  ALL_NOTES,
  NOTES_FOLDER,
  NoteSort,
  TRASH_FOLDER,
  folderCount,
  inFolder,
  newNoteBody,
  noteFolderNameError,
  noteSnippet,
  noteWhen,
  sortNotes,
  stepNote,
  visibleNotes
} from './notes-model';
import { Note, NoteFolder } from './notes.entities';

/** 侧栏的文件夹；右侧的数量由库里的笔记现数。 */
const FOLDERS = [
  { name: ALL_NOTES, icon: 'g-folder-g' },
  { name: NOTES_FOLDER, icon: 'g-folder-g' },
  { name: TRASH_FOLDER, icon: 'g-tag' }
] as const;

const TEXT_FORMATS = [
  { command: 'bold', title: 'apps.notes.bold', icon: 'g-bold' },
  { command: 'italic', title: 'apps.notes.italic', icon: 'g-italic' },
  { command: 'underline', title: 'apps.notes.underline', icon: 'g-underline' },
  { command: 'strike', title: 'apps.notes.strikethrough', icon: 'g-strike' }
] as const;

type TextFormat = (typeof TEXT_FORMATS)[number]['command'];
const STATE_COMMANDS = [...TEXT_FORMATS.map(format => format.command), 'bulletList', 'taskList', 'table'] as const;
const TABLE_EDITS = [
  { command: 'addRowBefore', title: 'apps.notes.addRowAbove' },
  { command: 'addRowAfter', title: 'apps.notes.addRowBelow' },
  { command: 'addColumnBefore', title: 'apps.notes.addColumnLeft' },
  { command: 'addColumnAfter', title: 'apps.notes.addColumnRight' }
] as const;

const sameList = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((item, i) => item === b[i]);

/**
 * 备忘录：文件夹、搜索、置顶优先的列表和可编辑的富文本文档。笔记存在桌面库里，所有窗口共用；
 * 编辑区只是当前这条笔记的编辑缓冲，输入停顿后（以及切换、关闭窗口时）写回库。
 */
@Component({
  selector: 'app-notes',
  imports: [ContextMenuTrigger, Icon, ResizableSidebar, TrafficLights],
  host: { style: 'display: contents' },
  templateUrl: './notes.html'
})
export class NotesApp {
  private readonly popover = inject(PopoverService);
  private readonly data = inject(DesktopData);
  private readonly wm = inject(WindowManager);
  private readonly frame = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly doc = viewChild.required<ElementRef<HTMLElement>>('doc');
  private readonly notes = liveQuery(
    () => Note.findAll({ where: ALL_ROWS, orderBy: [{ field: 'date', sort: 'desc' }] }),
    [],
    Note
  );
  private readonly noteFolders = liveQuery(
    () => NoteFolder.findAll({ where: ALL_ROWS, orderBy: [{ field: 'name', sort: 'asc' }] }),
    [],
    NoteFolder
  );
  private readonly list = computed(() =>
    sortNotes(visibleNotes(this.notes(), this.folder(), this.query()), this.sort())
  );
  private surface: Editor | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** 编辑区里现在装的是哪条笔记。 */
  private loaded: string | null = null;
  private operation: Promise<boolean> | null = null;
  private duplicateId: Note['id'] | null = null;
  /** 刚新建、等活查询带回来后再选中并聚焦的笔记。 */
  private fresh: string | null = null;

  protected readonly current = computed(() => this.notes().find(note => note.id === this.selected()));
  protected readonly win = inject(DesktopWindow);
  protected readonly i18n = useI18n();
  protected readonly editor = new NoteDocument(
    change => this.persist(change),
    key => this.i18n.t(key)
  );
  protected readonly busy = signal(false);
  protected readonly editable = computed(
    () => !this.busy() && !this.win.closePending() && this.editor.value() !== null
  );
  protected readonly actionError = signal('');
  protected readonly failure = computed(() => this.actionError() || this.editor.error());
  protected readonly recoveryDisabled = computed(() => this.busy() || this.editor.saving() || this.win.closePending());
  protected readonly folders = computed(() => [
    ...FOLDERS.map(folder => ({ ...folder, count: folderCount(this.notes(), folder.name) })),
    ...this.noteFolders().map(folder => ({
      name: folder.name,
      icon: 'g-folder-g',
      count: folderCount(this.notes(), folder.name)
    }))
  ]);
  protected readonly textFormats = TEXT_FORMATS;
  protected readonly trashFolder = TRASH_FOLDER;
  protected readonly folder = signal<string>(NOTES_FOLDER);
  protected readonly query = signal('');
  protected readonly selected = signal<string | null>(null);
  protected readonly sidebar = signal(true);
  protected readonly compactFolders = signal(false);
  /** 列表排序：默认编辑日期（新到旧）。 */
  protected readonly sort = signal<NoteSort>('edited');
  protected readonly active = signal<readonly string[]>([], { equal: sameList });
  protected readonly inTable = computed(() => this.active().includes('table'));
  protected readonly rows = computed(() => {
    const now = new Date();
    return this.list().map(note => ({
      id: note.id,
      title: `${note.pinned ? '📌 ' : ''}${note.title || 'New Note'}`,
      when: noteWhen(note.date, now),
      snippet: noteSnippet(note.body, this.i18n.t('apps.notes.noAdditionalText'))
    }));
  });

  constructor() {
    const menus = inject(DesktopMenus);
    this.win.setMenus(
      computed(() => {
        const file = this.i18n.t('shell.menu.sectionFile');
        const edit = this.i18n.t('shell.menu.sectionEdit');
        const format = this.i18n.t('apps.notes.sectionFormat');
        const view = this.i18n.t('shell.menu.sectionView');
        const windowSection = this.i18n.t('shell.menu.sectionWindow');
        const help = this.i18n.t('shell.menu.sectionHelp');
        const sections = menus.standard(
          'notes',
          {
            [file]: [
              { id: 'n', label: this.i18n.t('apps.notes.newNote'), key: '⌘N', run: () => this.create() },
              {
                id: 's',
                label: this.i18n.t('apps.notes.saveNote'),
                key: '⌘S',
                disabled: !this.editable(),
                run: () => this.retry()
              },
              {
                id: 'p',
                label: this.i18n.t(this.current()?.pinned ? 'apps.notes.unpinNote' : 'apps.notes.pinNote'),
                run: () => this.togglePin(),
                disabled: !this.current()
              },
              { id: 'f', label: this.i18n.t('apps.notes.newFolder'), key: '⇧⌘N', run: () => this.newFolder() },
              '-',
              { id: 'd', label: this.i18n.t('apps.notes.deleteNote'), run: () => this.remove() }
            ],
            [format]: [
              { id: 'b', label: this.i18n.t('apps.notes.bold'), key: '⌘B', run: () => this.format('bold') },
              { id: 'i', label: this.i18n.t('apps.notes.italic'), key: '⌘I', run: () => this.format('italic') },
              {
                id: 'u',
                label: this.i18n.t('apps.notes.underline'),
                key: '⌘U',
                run: () => this.format('underline')
              },
              '-',
              { id: 'c', label: this.i18n.t('apps.notes.checklist'), key: '⇧⌘L', run: () => this.checklist() },
              {
                id: 't',
                label: this.i18n.t('apps.notes.table'),
                disabled: !this.editable(),
                submenu: this.inTable() ? this.tableActions() : undefined,
                run: () => this.insertTable()
              }
            ],
            [view]: [
              {
                id: 'sort',
                label: this.i18n.t('apps.notes.sortBy'),
                submenu: [
                  {
                    id: 'se',
                    label: this.i18n.t('apps.notes.dateEdited'),
                    checked: this.sort() === 'edited',
                    run: () => this.setSort('edited')
                  },
                  {
                    id: 'sc',
                    label: this.i18n.t('apps.notes.dateCreated'),
                    checked: this.sort() === 'created',
                    run: () => this.setSort('created')
                  },
                  {
                    id: 'st',
                    label: this.i18n.t('apps.notes.title'),
                    checked: this.sort() === 'title',
                    run: () => this.setSort('title')
                  }
                ]
              },
              '-',
              {
                id: 'f',
                label: this.i18n.t('shell.menu.enterFullScreen'),
                key: '⌃⌘F',
                run: () => this.wm.zoomFront()
              },
              { id: 't', label: this.i18n.t('shell.menu.showToolbar'), key: '⌥⌘T', checked: true }
            ]
          },
          [file, edit, format, view, windowSection, help]
        );
        return sections.map(section =>
          section.label === edit ? { ...section, items: section.items.map(item => this.editorMenuItem(item)) } : section
        );
      })
    );
    /* 库里的笔记到达（首次加载、别的窗口增删、自己写入后回读）时，把编辑区对齐到选中项。 */
    afterRenderEffect(() => {
      this.list();
      this.busy();
      this.editor.saving();
      untracked(() => this.show());
      const editable = this.editable();
      const label = this.i18n.t('apps.notes.noteContent');
      if (this.surface) updateNoteEditor(this.surface, label, editable);
    });
    this.win.confirmClose = async () => {
      if (this.operation && !(await this.operation)) return false;
      return this.save();
    };
    effect(() => this.win.hasUnsavedChanges.set(this.editor.dirty() || this.editor.saving() || this.busy()));
    const beforeUnload = (event: BeforeUnloadEvent): void => {
      if (!this.editor.dirty() && !this.editor.saving() && !this.busy()) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', beforeUnload);
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      window.removeEventListener('beforeunload', beforeUnload);
      this.win.confirmClose = null;
      this.win.hasUnsavedChanges.set(false);
      this.surface?.destroy();
      this.editor.dispose();
    });
  }

  protected pickFolder(name: string): Promise<boolean> {
    return this.operate(() => {
      this.folder.set(name);
      this.show(true);
    });
  }

  protected pick(id: string): Promise<boolean> {
    return this.operate(() => {
      this.selected.set(id);
      this.show(true);
    });
  }

  protected async menu(event: ContextMenuRequest, id: string): Promise<void> {
    if (event instanceof MouseEvent) event.preventDefault();
    if (id !== this.selected() && !(await this.pick(id))) return;
    const note = this.current();
    if (!note) return;
    this.popover.contextMenu(
      event,
      [
        {
          id: 'p',
          label: this.i18n.t(note.pinned ? 'apps.notes.unpinNote' : 'apps.notes.pinNote'),
          run: () => this.togglePin()
        },
        { id: 'd', label: this.i18n.t('apps.notes.duplicate'), run: () => this.duplicate() },
        {
          id: 'm',
          label: this.i18n.t('apps.notes.moveToFolder'),
          submenu: [
            {
              id: 'mn',
              label: NOTES_FOLDER,
              checked: note.folder === NOTES_FOLDER,
              run: () => this.moveTo(NOTES_FOLDER)
            },
            ...this.noteFolders().map(folder => ({
              id: `mf-${folder.name}`,
              label: folder.name,
              checked: note.folder === folder.name,
              run: () => this.moveTo(folder.name)
            }))
          ]
        },
        '-',
        ...(this.folder() === TRASH_FOLDER ?
          ([{ id: 'r', label: this.i18n.t('apps.notes.recoverNote'), run: () => this.recover() }] as const)
        : []),
        { id: 'x', label: this.i18n.t('apps.notes.delete'), run: () => this.remove() }
      ],
      'kind' in event ? note.title : undefined
    );
  }

  /** 列表方向键：上下移动选中项并把焦点带过去。 */
  protected rowKey(event: KeyboardEvent, id: string): void {
    const step =
      event.key === 'ArrowDown' ? 1
      : event.key === 'ArrowUp' ? -1
      : 0;
    if (!step) return;
    event.preventDefault();
    const target = stepNote(this.list(), id, step);
    if (!target) return;
    void this.pick(target).then(ok => {
      if (!ok) return;
      (event.currentTarget as HTMLElement).parentElement
        ?.querySelector<HTMLElement>(`[data-id="${CSS.escape(target)}"]`)
        ?.focus();
    });
  }

  /** View 菜单的排序方式。 */
  protected setSort(sort: NoteSort): void {
    this.sort.set(sort);
    this.show(true);
  }

  /** 把当前笔记移到另一个文件夹（右键「Move to Folder」与废纸篓恢复共用）。 */
  protected moveTo(folder: string): Promise<boolean> {
    return this.operate(async () => {
      const value = this.editor.value();
      if (!value) return;
      await this.data.transaction(async executor => {
        const repository = executor.getRepository(Note);
        const [note] = await repository.find({ where: this.whereId(value.id), limit: 1 });
        if (!note) throw new NoteSaveError('missing');
        if (!sameNoteContent(note, value)) throw new NoteSaveError('conflict');
        await repository.update(note, { folder });
      });
    });
  }

  /** 从废纸篓恢复：放回 Notes 文件夹。 */
  protected recover(): Promise<boolean> {
    return this.moveTo(NOTES_FOLDER);
  }

  protected search(event: Event): void {
    const input = event.target as HTMLInputElement;
    const query = input.value;
    void this.operate(() => {
      this.query.set(query);
      this.show(true);
    }).then(() => {
      input.value = this.query();
    });
  }

  protected toggleCompactFolders(): void {
    this.compactFolders.update(open => !open);
  }

  protected toggleSidebar(): void {
    this.sidebar.update(visible => !visible);
  }

  protected newFolder(): void {
    const bounds = (this.frame.nativeElement.closest('.win') ?? this.frame.nativeElement).getBoundingClientRect();
    this.popover.openComponent(
      NoteFolderEditor,
      {
        x: Math.min(bounds.left + 18, innerWidth - 338),
        y: Math.min(bounds.top + 56, innerHeight - 190),
        origin: 'top left',
        focus: true,
        onClose: reason => {
          if (RETURNS_FOCUS.has(reason)) this.frame.nativeElement.focus();
        }
      },
      { submit: (name: string) => this.createFolder(name) }
    );
  }

  protected createFolder(name: string): Promise<string> {
    const trimmed = name.trim();
    const problem = noteFolderNameError(
      trimmed,
      this.noteFolders().map(folder => folder.name),
      key => this.i18n.t(key)
    );
    if (problem) return Promise.resolve(problem);
    return this.operate(async () => {
      const folder = this.data.instantiate(NoteFolder, { name: trimmed });
      await this.data.transaction(async executor => {
        const repository = executor.getRepository(NoteFolder);
        const existing = await repository.find({ where: ALL_ROWS });
        if (existing.some(item => item.name.toLowerCase() === trimmed.toLowerCase()))
          throw new Error('A folder with that name already exists.');
        await repository.create(folder);
      });
      this.folder.set(trimmed);
      this.query.set('');
    }).then(ok => (ok ? '' : this.actionError() || this.i18n.t('error.notes.folderNotCreated')));
  }

  protected create(): Promise<boolean> {
    return this.operate(async () => {
      const date = new Date();
      const folder = this.folder();
      const note = this.data.instantiate(Note, {
        folder: folder === TRASH_FOLDER || folder === ALL_NOTES ? NOTES_FOLDER : folder,
        title: 'New Note',
        date,
        body: newNoteBody(date),
        pinned: false
      });
      await (await this.data.repository(Note)).create(note);
      this.fresh = note.id;
      this.folder.set(note.folder);
      this.query.set('');
    });
  }

  protected remove(): Promise<boolean> {
    return this.operate(async () => {
      const value = this.editor.value();
      if (!value) return;
      await this.data.transaction(async executor => {
        const repository = executor.getRepository(Note);
        const [note] = await repository.find({ where: this.whereId(value.id), limit: 1 });
        if (!note) throw new NoteSaveError('missing');
        if (!sameNoteContent(note, value)) throw new NoteSaveError('conflict');
        if (note.folder === TRASH_FOLDER) await repository.remove(note);
        else await repository.update(note, { folder: TRASH_FOLDER });
      });
      this.editor.discard(null);
      this.loaded = null;
      this.mountEditor(null, false);
      this.selected.set(null);
    });
  }

  protected togglePin(): Promise<boolean> {
    return this.operate(async () => {
      const value = this.editor.value();
      if (!value) return;
      await this.data.transaction(async executor => {
        const repository = executor.getRepository(Note);
        const [note] = await repository.find({ where: this.whereId(value.id), limit: 1 });
        if (!note) throw new NoteSaveError('missing');
        if (!sameNoteContent(note, value)) throw new NoteSaveError('conflict');
        await repository.update(note, { pinned: !note.pinned });
      });
    });
  }

  protected format(command: TextFormat | 'bulletList'): void {
    if (!this.surface || !this.editable()) return;
    const chain = this.surface.chain().focus();
    const format = {
      bold: () => chain.toggleBold(),
      italic: () => chain.toggleItalic(),
      underline: () => chain.toggleUnderline(),
      strike: () => chain.toggleStrike(),
      bulletList: () => chain.toggleBulletList()
    };
    format[command]().run();
  }

  protected checklist(): void {
    if (this.editable()) this.surface?.chain().focus().toggleTaskList().run();
  }

  protected table(event: MouseEvent): void {
    if (!this.inTable()) {
      this.insertTable();
      return;
    }
    this.popover.menuUnder(event.currentTarget as HTMLElement, this.tableActions(), {
      keyboard: event.detail === 0,
      label: this.i18n.t('apps.notes.table')
    });
  }

  protected retry(): Promise<boolean> {
    return this.operate(() => undefined);
  }

  protected discardChanges(): Promise<boolean> {
    return this.operate(async () => {
      const draft = this.editor.value();
      if (!draft) return;
      const repository = await this.data.repository(Note);
      const [latest] = await repository.find({ where: this.whereId(draft.id), limit: 1 });
      this.editor.discard(latest ?? null);
      this.duplicateId = null;
      this.loaded = latest?.id ?? null;
      this.selected.set(this.loaded);
      this.mountEditor(latest ?? null, false);
    }, false);
  }

  protected duplicate(): Promise<boolean> {
    return this.operate(async () => {
      const value = this.editor.value();
      if (!value) return;
      this.duplicateId ??= crypto.randomUUID();
      const copy = this.data.instantiate(Note, {
        ...value,
        id: this.duplicateId,
        date: new Date(),
        folder: NOTES_FOLDER,
        pinned: false
      });
      await this.data.transaction(async executor => {
        const repository = executor.getRepository(Note);
        const [existing] = await repository.find({ where: this.whereId(copy.id), limit: 1 });
        if (existing && !sameNoteContent(existing, copy)) throw new NoteSaveError('conflict');
        if (!existing) await repository.create(copy);
      });
      this.duplicateId = null;
      this.editor.discard(copy);
      this.loaded = null;
      this.mountEditor(null, false);
      this.fresh = copy.id;
      this.selected.set(copy.id);
      this.folder.set(NOTES_FOLDER);
      this.query.set('');
    }, false);
  }

  private insertTable(): void {
    if (this.editable()) this.surface?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  }

  private tableActions(): MenuEntry[] {
    const surface = this.surface;
    const can = surface?.can();
    return TABLE_EDITS.map(({ command, title }) => ({
      id: command,
      label: this.i18n.t(title),
      disabled: !can?.[command](),
      run: () => {
        if (surface === this.surface && this.editable()) surface?.chain().focus()[command]().run();
      }
    }));
  }

  private editorMenuItem(item: MenuEntry): MenuEntry {
    if (!isMenuCommand(item)) return item;
    const command =
      item.id === 'u' ? 'undo'
      : item.id === 'r' ? 'redo'
      : item.id === 'a' ? 'selectAll'
      : null;
    if (!command) return item;
    return {
      ...item,
      run: () => {
        if (!this.surface || !this.editable() || document.activeElement?.matches('input[data-q]')) {
          item.run?.();
          return;
        }
        this.surface.chain().focus()[command]().run();
      }
    };
  }

  private saveSoon(surface: Editor): void {
    const value = this.editor.value();
    if (!value || surface !== this.surface || value.id !== this.loaded) return;
    const { body, title } = readNoteEditor(surface);
    this.editor.edit({ body, title: title || value.title });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.save(), 420);
  }

  /**
   * 把编辑区对齐到选中的笔记：选中项失效时回到第一条，再把它的正文放进编辑区。
   * 已经在编辑区里的笔记不重放，免得自动保存、别的窗口引起的刷新打断输入。
   * 刚新建的笔记等活查询把它带回来之后才选中并把光标放进标题。
   *
   * `reselect` 是用户刚点了文件夹、笔记或搜索：选中项必须还在列表里。数据刷新引起的对齐（默认）只要求它还在当前文件夹——
   * 边改边存时标题或正文不再匹配搜索词，编辑区不能突然换成别的笔记。
   *
   * 渲染后的对齐不改变文件夹与搜索词；草稿或在途写入始终保留当前编辑器。
   */
  private show(reselect = false): void {
    if (this.editor.dirty() || this.editor.saving()) return;
    if (this.busy() && !reselect) return;
    if (this.fresh && !this.notes().some(note => note.id === this.fresh)) return;
    const created = this.fresh !== null && this.notes().some(note => note.id === this.fresh) ? this.fresh : null;
    if (created !== null) {
      this.fresh = null;
      this.selected.set(created);
    }
    const list = this.list();
    const kept = this.current();
    const stays =
      kept !== undefined && (reselect ? list.some(note => note.id === kept.id) : inFolder(kept, this.folder()));
    if (!stays) this.selected.set(list[0]?.id ?? null);
    const note = this.current();
    const id = note?.id ?? null;
    if (id === this.loaded) return;
    if (!this.editor.open(note ?? null)) return;
    this.loaded = id;
    this.mountEditor(note ?? null, created !== null && id === created);
  }

  private mountEditor(note: NoteSnapshot | null, focusTitle: boolean): void {
    this.surface?.destroy();
    this.surface = undefined;
    this.active.set([]);
    if (!note) return;
    this.surface = createNoteEditor({
      element: this.doc().nativeElement,
      body: note.body,
      label: this.i18n.t('apps.notes.noteContent'),
      editable: this.editable(),
      onUpdate: surface => this.saveSoon(surface),
      onTransaction: surface => this.active.set(STATE_COMMANDS.filter(name => surface.isActive(name))),
      onSave: () => {
        if (this.editable()) void this.save();
      }
    });
    const first = this.surface.state.doc.firstChild;
    if (focusTitle && first) this.surface.commands.focus(first.nodeSize - 1);
  }

  private save(): Promise<boolean> {
    clearTimeout(this.timer);
    return this.editor.save();
  }

  private operate(action: () => void | Promise<void>, saveCurrent = true): Promise<boolean> {
    if (this.operation || this.win.closePending()) return Promise.resolve(false);
    clearTimeout(this.timer);
    this.actionError.set('');
    this.busy.set(true);
    this.operation = this.perform(action, saveCurrent).finally(() => {
      this.busy.set(false);
      this.operation = null;
    });
    return this.operation;
  }

  private async perform(action: () => void | Promise<void>, saveCurrent: boolean): Promise<boolean> {
    try {
      if (saveCurrent && !(await this.save())) return false;
      if (!saveCurrent && this.editor.saving()) await this.editor.save();
      await action();
      return true;
    } catch (error) {
      this.actionError.set(noteFailureMessage(error, key => this.i18n.t(key)));
      return false;
    }
  }

  private async persist({ base, value }: NoteWrite): Promise<void> {
    await this.data.transaction(async executor => {
      const repository = executor.getRepository(Note);
      const [note] = await repository.find({ where: this.whereId(value.id), limit: 1 });
      if (!note) throw new NoteSaveError('missing');
      if (sameNoteContent(note, value)) return;
      if (!sameNoteContent(note, base)) throw new NoteSaveError('conflict');
      await repository.update(note, { body: value.body, title: value.title });
    });
  }

  private whereId(id: NoteSnapshot['id']) {
    return { combinator: 'and' as const, rules: [{ field: 'id' as const, operator: '=' as const, value: id }] };
  }
}
