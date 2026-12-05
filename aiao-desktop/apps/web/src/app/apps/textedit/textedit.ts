import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
  untracked,
  viewChild
} from '@angular/core';


import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOpenChange,
  AlertDialogTitle
} from '@ui-sdk/angular/alert-dialog';
import { extensionOf, isTextName } from '../../disk/disk-kinds';
import { samePath } from '../../disk/disk-path';
import { appFilesOver } from '../../services/app-files';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { FilePanels, FilePanelTicket } from '../../services/file-panels';
import { FileSystem } from '../../services/file-system';
import { MenuEntry } from '../../services/menu';
import { Toast } from '../../services/toast';
import { WindowManager } from '../../services/window-manager';
import { Icon } from '../../shared/icon';
import { TrafficLights } from '../../shared/traffic-lights';
import { SaveLocation, TextDocument } from './text-document';
import { cleanRichHtml, FONT_SIZES, FONTS, richBody, richSource } from './textedit-rich';
import { autolink, findInEditor } from './textedit-text';
import { useTextEditI18n } from './textedit-i18n';

const TEXT_EXTENSIONS = ['text/*', 'application/json', 'application/xml', '.md', '.log', '.sh', '.ts', '.tsx'];
const STYLES = [
  { value: 'bold', label: 'apps.textedit.bold', glyph: 'B' },
  { value: 'italic', label: 'apps.textedit.italic', glyph: 'I' },
  { value: 'underline', label: 'apps.textedit.underline', glyph: 'U' }
] as const;
const ALIGNMENTS = [
  { value: 'justifyLeft', label: 'apps.textedit.alignLeft' },
  { value: 'justifyCenter', label: 'apps.textedit.alignCenter' },
  { value: 'justifyRight', label: 'apps.textedit.alignRight' },
  { value: 'justifyFull', label: 'apps.textedit.justify' }
] as const;
const FORMATTED = 'b, blockquote, em, font, i, li, ol, s, strong, u, ul, [style], [align]';
const EMPTY_FORMAT = {
  font: 'Helvetica',
  size: '',
  style: 'regular',
  active: [] as string[],
  color: '#000000',
  highlight: '#ffffff',
  spacing: '1'
};
const isHtml = (name: string): boolean => ['html', 'htm'].includes(extensionOf(name));

type DocumentChoice = 'save' | 'discard' | 'cancel';
type EditorPrompt = 'close' | 'reload' | 'plain';

@Component({
  selector: 'app-textedit',
  imports: [
    AlertDialog,
    AlertDialogClose,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogTitle,
    Icon,
    TrafficLights
  ],
  host: { style: 'display: contents', '(click)': 'openLink($event)' },
  styleUrl: './textedit.scss',
  templateUrl: './textedit.html'
})
export class TextEditApp {
  private readonly win = inject(DesktopWindow);
  private readonly injector = inject(Injector);
  private readonly fs = inject(FileSystem);
  private readonly wm = inject(WindowManager);
  private readonly panels = inject(FilePanels);
  private readonly dom = inject(DOCUMENT);
  private readonly toast = inject(Toast);
  private readonly doc = viewChild.required<ElementRef<HTMLElement>>('doc');
  private panel: FilePanelTicket | null = null;
  private resolveChoice: ((choice: DocumentChoice) => void) | null = null;
  private readonly panelOpen = signal(false);
  private renderedSource: string | null = null;
  private selection: Range | null = null;
  private readonly searchField = viewChild<ElementRef<HTMLInputElement>>('searchField');
  protected readonly i18n = useTextEditI18n();
  protected readonly document = new TextDocument(
    appFilesOver(this.fs),
    name => this.chooseSave(name),
    this.win.options.node?.path ?? null,
    key => this.i18n.t(key)
  );
  protected readonly fonts = FONTS;
  protected readonly sizes = FONT_SIZES;
  protected readonly styles = STYLES;
  protected readonly alignments = ALIGNMENTS;
  protected readonly ticks = Array.from({ length: 48 }, (_, index) => index / 2);
  protected readonly format = signal(EMPTY_FORMAT);
  protected readonly prompt = signal<EditorPrompt | null>(null);
  protected readonly rich = signal(!this.win.options.node);
  protected readonly ruler = signal(true);
  protected readonly find = signal(false);
  protected readonly search = signal('');
  protected readonly searchResult = signal<boolean | null>(null);
  protected readonly name = computed(() =>
    this.document.path() ? this.document.name() : this.i18n.t('apps.textedit.untitled')
  );
  protected readonly title = computed(
    () => `${this.name()}${this.document.dirty() ? this.i18n.t('apps.textedit.editedSuffix') : ''}`
  );
  protected readonly heading = computed(
    () =>
      ({
        close: 'apps.textedit.saveBeforeClose',
        reload: 'apps.textedit.discardAndReload',
        plain: 'apps.textedit.makePlainText'
      })[this.prompt() ?? 'close']
  );
  protected readonly busy = computed(() => ['loading', 'saving'].includes(this.document.status()));
  protected readonly blocked = computed(
    () => this.document.status() === 'loading' || this.win.closePending() || this.prompt() !== null || this.panelOpen()
  );
  protected readonly statusLabel = computed(() => {
    if (this.document.status() === 'saving') return this.i18n.t('apps.textedit.saving');
    if (this.document.status() === 'loading') return this.i18n.t('apps.textedit.loading');
    if (this.document.error()) return this.i18n.t('apps.textedit.notSaved');
    if (this.document.dirty() || !this.document.stamp()) return this.i18n.t('apps.textedit.unsaved');
    return this.i18n.t('apps.textedit.saved');
  });

  constructor() {
    const menus = inject(DesktopMenus);
    this.win.setMenus(
      computed(() => {
        const t = this.i18n.t;
        const standard = menus.standard(
          'textedit',
          {
            [this.i18n.t('shell.menu.sectionFile')]: [
              {
                id: 'n',
                label: this.i18n.t('shell.menu.newWindow'),
                key: '⌘N',
                run: () => this.wm.open('textedit', { force: true })
              },
              {
                id: 'open',
                label: t('shell.dock.open') + '…',
                key: '⌘O',
                disabled: this.blocked(),
                run: () => void this.openDocument()
              },
              { id: 'w', label: this.i18n.t('shell.menu.closeWindow'), key: '⌘W', run: () => this.wm.closeFront() },
              '-',
              {
                id: 's',
                label: this.i18n.t('apps.textedit.save'),
                key: '⌘S',
                disabled: this.busy() || this.blocked(),
                run: () => void this.save()
              },
              {
                id: 'sa',
                label: this.i18n.t('apps.textedit.saveAs'),
                key: '⇧⌘S',
                disabled: this.busy() || this.blocked(),
                run: () => void this.save(true)
              },
              {
                id: 'reload',
                label: this.i18n.t('apps.textedit.reloadFromDisk'),
                disabled: this.busy() || !this.document.path(),
                run: () => void this.reload()
              }
            ],
            [t('shell.menu.sectionView')]: [
              {
                id: 'ruler',
                label: t(this.ruler() ? 'apps.textedit.hideRuler' : 'apps.textedit.showRuler'),
                key: '⌘R',
                disabled: !this.rich(),
                run: () => this.ruler.update(show => !show)
              },
              {
                id: 'word-count',
                label: t('apps.textedit.wordCount'),
                run: () => this.toast.show('apps.textedit.wordCountToast', { count: this.wordCount() })
              }
            ],
            [t('shell.menu.sectionFormat')]: this.formatMenu()
          },
          [
            t('shell.menu.sectionFile'),
            t('shell.menu.sectionEdit'),
            t('shell.menu.sectionFormat'),
            t('shell.menu.sectionView'),
            t('shell.menu.sectionWindow'),
            t('shell.menu.sectionHelp')
          ]
        );
        return standard.map(section =>
          section.label === t('shell.menu.sectionEdit') ?
            {
              ...section,
              items: [
                ...section.items,
                '-',
                { id: 'find', label: t('shell.menu.find'), key: '⌘F', run: () => this.toggleFind(true) }
              ]
            }
          : section
        );
      })
    );
    this.win.confirmClose = () => this.confirmClose();
    effect(() => {
      this.win.hasUnsavedChanges.set(this.document.dirty() || this.document.status() === 'saving');
      this.win.title.set(this.title());
      this.rememberDocument();
    });
    afterNextRender(() => {
      const path = this.win.options.node?.path;
      if (path) void this.document.load(path);
      this.installEffects();
      this.dom.addEventListener('selectionchange', updateSelection);
      if (!path && this.dom.activeElement?.classList.contains('win')) this.doc().nativeElement.focus();
    });
    const beforeUnload = (event: BeforeUnloadEvent): void => {
      if (!this.document.dirty() && this.document.status() !== 'saving') return;
      event.preventDefault();
      event.returnValue = '';
    };
    const updateSelection = (): void => this.trackSelection();
    window.addEventListener('beforeunload', beforeUnload);
    inject(DestroyRef).onDestroy(() => {
      window.removeEventListener('beforeunload', beforeUnload);
      this.dom.removeEventListener('selectionchange', updateSelection);
      this.win.confirmClose = null;
      this.win.hasUnsavedChanges.set(false);
      this.document.dispose();
      this.panel?.close();
      this.choose('cancel');
    });
  }

  protected edit(): void {
    const editor = this.doc().nativeElement;
    const shouldKeepHtml =
      this.rich() && (richBody(this.document.savedText()) !== null || !!editor.querySelector(FORMATTED));
    const source = shouldKeepHtml ? this.serialize() : editor.innerText;
    this.renderedSource = source;
    this.document.edit(source);
    this.win.hasUnsavedChanges.set(this.document.dirty());
  }

  protected key(event: KeyboardEvent): void {
    if (!(event.metaKey || event.ctrlKey) || event.altKey || event.isComposing) return;
    const key = event.key.toLowerCase();
    if (key === 'a' && !event.shiftKey && !this.blocked()) {
      event.preventDefault();
      const range = this.dom.createRange();
      range.selectNodeContents(this.doc().nativeElement);
      this.restoreSelection(range);
      return;
    }
    if (key === 's') {
      event.preventDefault();
      if (!this.blocked()) void this.save(event.shiftKey);
    }
    if (key === 'f') {
      event.preventDefault();
      this.toggleFind(true);
    }
    const style = STYLES.find(item => item.glyph.toLowerCase() === key);
    if (style) {
      event.preventDefault();
      this.apply(style.value);
    }
  }

  protected paste(event: ClipboardEvent): void {
    if (this.blocked()) return;
    const data = event.clipboardData;
    if (!data) return;
    event.preventDefault();
    const markup = this.rich() ? data.getData('text/html') : '';
    if (markup) this.dom.execCommand('insertHTML', false, cleanRichHtml(this.dom, markup));
    else this.dom.execCommand('insertText', false, data.getData('text/plain'));
  }

  protected async save(asCopy = false): Promise<boolean> {
    const path = this.document.path();
    const changesFormat =
      path && (richBody(this.document.text()) !== null) !== (richBody(this.document.savedText()) !== null);
    const saved = await this.document.save(asCopy || !!changesFormat);
    const error = this.document.error();
    if (saved) {
      this.rememberDocument();
      if (!this.document.dirty()) this.rich.set(richBody(this.document.text()) !== null);
    } else if (error) this.toast.show(error);
    return saved;
  }

  protected async reload(): Promise<void> {
    const path = this.document.path();
    if (!path || this.busy() || this.blocked()) return;
    if (this.document.dirty() && (await this.ask('reload')) !== 'discard') return;
    await this.document.load(path);
  }

  protected closePrompt(event: AlertDialogOpenChange): void {
    const choice = event.returnValue;
    this.choose(choice === 'save' || choice === 'discard' ? choice : 'cancel');
  }

  protected choose(choice: DocumentChoice): void {
    this.prompt.set(null);
    this.resolveChoice?.(choice);
    this.resolveChoice = null;
  }

  /** 正文里的网址是注入的 HTML，只能在窗口上做事件委托；原版由文档级的 `data-openext` 处理器统一交给真实浏览器，这里只管本窗口。 */
  protected openLink(event: MouseEvent): void {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!link || !/^https?:$/.test(link.protocol)) return;
    event.preventDefault();
    window.open(link.href, '_blank', 'noopener');
  }

  protected apply(command: string, value?: string): void {
    if (!this.rich() || this.blocked()) return;
    this.restoreSelection();
    this.dom.execCommand(command, false, value);
    this.edit();
    this.trackSelection();
  }

  protected changeStyle(style: string): void {
    if (!this.rich() || this.blocked()) return;
    this.restoreSelection();
    const desired = style.split('-');
    for (const key of ['bold', 'italic']) {
      if (this.dom.queryCommandState(key) !== desired.includes(key)) this.dom.execCommand(key);
    }
    this.edit();
    this.trackSelection();
  }

  protected changeSpacing(spacing: string): void {
    if (!this.rich() || this.blocked()) return;
    this.restoreSelection();
    this.dom.execCommand('formatBlock', false, 'div');
    const editor = this.doc().nativeElement;
    const selected = this.dom.getSelection();
    const line = selected?.anchorNode?.parentElement?.closest<HTMLElement>('div, p, li');
    if (line && line !== editor && editor.contains(line)) line.style.lineHeight = spacing;
    this.edit();
    this.trackSelection();
  }

  protected toggleFind(open: boolean): void {
    if (open && this.blocked()) return;
    this.find.set(open);
    if (!open) {
      this.restoreSelection();
      return;
    }
    afterNextRender(
      () => {
        const field = this.searchField()?.nativeElement;
        field?.focus();
        field?.select();
      },
      { injector: this.injector }
    );
  }

  protected findKey(event: KeyboardEvent): void {
    if (event.isComposing || (event.key !== 'Enter' && event.key !== 'Escape')) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.key === 'Enter') this.findNext(event.shiftKey);
    else this.toggleFind(false);
  }

  protected findNext(backwards = false): void {
    const editor = this.doc().nativeElement;
    const query = this.search();
    const range = findInEditor(editor, query, this.selection, backwards);
    this.searchResult.set(!!range);
    if (!range) return;
    this.restoreSelection(range);
    range.startContainer.parentElement?.scrollIntoView({ block: 'nearest' });
  }

  private formatMenu(): MenuEntry[] {
    return [
      {
        id: 'format',
        label: this.i18n.t(this.rich() ? 'apps.textedit.makePlainText' : 'apps.textedit.makeRichText'),
        key: '⇧⌘T',
        disabled: this.blocked(),
        run: () => void this.convertFormat()
      },
      '-',
      ...STYLES.map(({ value, label, glyph }) => ({
        id: value,
        label: this.i18n.t(label),
        key: `⌘${glyph}`,
        disabled: !this.rich() || this.blocked(),
        checked: this.format().active.includes(value),
        run: () => this.apply(value)
      }))
    ];
  }

  private async convertFormat(): Promise<void> {
    if (this.blocked()) return;
    if (this.rich() && richBody(this.document.text()) !== null && (await this.ask('plain')) !== 'discard') return;
    this.rich.update(rich => !rich);
    const editor = this.doc().nativeElement;
    if (!this.rich()) editor.innerHTML = autolink(editor.innerText);
    this.edit();
    editor.focus();
  }

  private restoreSelection(range?: Range): void {
    const editor = this.doc().nativeElement;
    const selection = this.dom.getSelection();
    if (!range && this.dom.activeElement === editor && selection?.rangeCount) {
      const live = selection.getRangeAt(0);
      if (editor.contains(live.commonAncestorContainer)) return;
    }
    editor.focus({ preventScroll: true });
    const target = range ?? this.selection;
    if (!target || !selection || !editor.contains(target.commonAncestorContainer)) return;
    selection.removeAllRanges();
    selection.addRange(target);
    this.selection = target.cloneRange();
  }

  private trackSelection(): void {
    const editor = this.doc()?.nativeElement;
    const selection = this.dom.getSelection();
    if (!editor || !selection?.rangeCount || !editor.contains(selection.getRangeAt(0).commonAncestorContainer)) return;
    this.selection = selection.getRangeAt(0).cloneRange();
    if (!this.rich()) return;
    const active = [...STYLES, ...ALIGNMENTS]
      .filter(({ value }) => this.dom.queryCommandState(value))
      .map(({ value }) => value);
    const font = this.dom.queryCommandValue('fontName').replace(/['"]/g, '');
    const bold = active.includes('bold');
    const italic = active.includes('italic');
    const line = selection.anchorNode?.parentElement?.closest<HTMLElement>('div, p, li');
    this.format.set({
      ...EMPTY_FORMAT,
      font: this.fonts.find(item => item === font) ?? EMPTY_FORMAT.font,
      size:
        selection.anchorNode?.parentElement?.closest('font[size], [style*="font-size"]') ?
          this.dom.queryCommandValue('fontSize')
        : '',
      style:
        bold && italic ? 'bold-italic'
        : bold ? 'bold'
        : italic ? 'italic'
        : 'regular',
      spacing: line?.style.lineHeight || '1',
      active
    });
  }

  private serialize(): string {
    return richSource(cleanRichHtml(this.dom, this.doc().nativeElement.innerHTML));
  }

  private installEffects(): void {
    effect(
      () => {
        const text = this.document.text();
        const element = this.doc().nativeElement;
        if (this.renderedSource === text) return;
        this.renderedSource = text;
        this.selection = null;
        const body = richBody(text);
        element.innerHTML = body === null ? autolink(text) : cleanRichHtml(this.dom, body);
        this.rich.set(body !== null || !untracked(() => this.document.path()));
        this.format.set(EMPTY_FORMAT);
      },
      { injector: this.injector }
    );
    effect(
      () => {
        const path = this.document.path();
        const node = path ? this.fs.nodeAt(path) : null;
        const stamp = untracked(() => this.document.stamp());
        const changed = node && stamp && (node.date?.getTime() !== stamp.modified || node.bytes !== stamp.size);
        if (path && changed)
          untracked(() => {
            if (!this.document.dirty() && !this.busy() && !this.prompt()) void this.document.load(path);
          });
      },
      { injector: this.injector }
    );
  }

  private ask(action: EditorPrompt): Promise<DocumentChoice> {
    this.prompt.set(action);
    return new Promise(resolve => (this.resolveChoice = resolve));
  }

  private async confirmClose(): Promise<boolean> {
    if (this.prompt() || (this.panelOpen() && this.document.status() !== 'saving')) return false;
    if (this.document.status() === 'saving') await this.save();
    if (!this.document.dirty()) return true;
    const choice = await this.ask('close');
    if (choice === 'cancel') return false;
    if (choice === 'discard') return true;
    return (await this.save()) && !this.document.dirty();
  }

  private rememberDocument(): void {
    const path = this.document.path();
    if (path) this.win.restoreOptions.set({ file: this.document.name(), nodePath: path });
  }

  private async openDocument(): Promise<void> {
    if (this.blocked() || this.busy()) return;
    const result = await this.showPanel(
      this.panels.show({
        mode: 'open',
        app: this.win.app,
        accept: TEXT_EXTENSIONS,
        maxBytes: Number.MAX_SAFE_INTEGER,
        suggestedName: '',
        nameLength: 255,
        initialDir: this.document.path()?.slice(0, -1),
        restoreFocus: () => this.doc()?.nativeElement.focus()
      })
    );
    if (result?.kind !== 'open') return;
    const current = this.document.path();
    if (current && samePath(current, result.path)) return;
    const node = this.fs.nodeAt(result.path);
    if (!node || !isTextName(node.name)) return;
    this.fs.noteOpened(result.path);
    this.wm.open('textedit', { force: true, node, file: node.name });
  }

  private async chooseSave(name: string): Promise<SaveLocation | null> {
    const initial = this.document.path();
    const extension = this.rich() ? 'html' : 'txt';
    const sameFormat = (richBody(this.document.savedText()) !== null) === this.rich();
    const dot = name.lastIndexOf('.');
    const base = dot > 0 ? name.slice(0, dot) : name;
    const suggested =
      !initial ? this.i18n.t('apps.textedit.untitled')
      : sameFormat ? name
      : `${base}.${extension}`;
    const result = await this.showPanel(
      this.panels.show({
        mode: 'save',
        app: this.win.app,
        accept: [],
        maxBytes: Number.MAX_SAFE_INTEGER,
        suggestedName: suggested,
        nameLength: 255,
        initialDir: initial?.slice(0, -1),
        saveSheet: {
          anchor: () => {
            const box = this.win.box();
            return { ...box, top: box.top + (this.rich() ? 56 : 28) };
          },
          defaultExtension: extension,
          formats: [
            { extension: 'txt', label: this.i18n.t('apps.textedit.plainTextFormat') },
            { extension: 'html', label: this.i18n.t('apps.textedit.htmlFormat') }
          ]
        },
        restoreFocus: () => this.doc()?.nativeElement.focus()
      })
    );
    if (!result) return null;
    if (result.kind !== 'save') throw new Error(this.i18n.t('error.textedit.savePanelUnexpected'));
    const path = [...result.dir, result.name];
    return {
      path,
      replace: result.replace,
      content: isHtml(result.name) ? this.serialize() : this.plainContent(),
      afterSave: () => {
        if (result.tags) void this.fs.setTags(path, result.tags).catch(error => this.toast.show(String(error)));
      }
    };
  }

  private async showPanel(ticket: FilePanelTicket) {
    this.panel = ticket;
    this.panelOpen.set(true);
    const result = await ticket.result;
    this.panel = null;
    this.panelOpen.set(false);
    return result;
  }

  private plainContent(): string {
    const source = this.document.text();
    return richBody(source) === null ? source : this.doc().nativeElement.innerText;
  }

  private wordCount(): number {
    return this.doc().nativeElement.innerText.trim().split(/\s+/).filter(Boolean).length;
  }
}
