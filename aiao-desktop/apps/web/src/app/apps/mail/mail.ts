import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild
} from '@angular/core';

import { useI18n } from '@aiao/rxdb-i18n-angular';
import { LucideFlag, LucideForward, LucideReply } from '@lucide/angular';

import { DesktopData } from '../../data/desktop-data';
import { ALL_ROWS, liveQuery } from '../../data/live-query';
import { localWriteFailureMessage } from '../../data/local-write-error';
import { ContentActions } from '../../services/content-actions';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import type { MenuEntry } from '../../services/menu';
import { PopoverService } from '../../services/popover';
import { PrintableContent, printableText } from '../../services/print-document';
import { Toast } from '../../services/toast';
import { WindowManager } from '../../services/window-manager';
import { ContextMenuTrigger } from '../../shared/context-menu-trigger';
import type { ContextMenuRequest } from '../../shared/touch-context-menu';
import { clamp } from '../../shared/format';
import { Icon } from '../../shared/icon';
import { TrafficLights } from '../../shared/traffic-lights';
import { MailComposer } from './mail-composer';
import type { PartyFields } from './mail-model';
import {
  DRAFTS_MAILBOX,
  counterpartOf,
  mailboxLabel as labelForMailbox,
  mailMatches,
  mailsIn,
  partyOf
} from './mail-model';
import { MailMailbox, MailMessage } from './mail.entities';

const STACKED_WIDTH = 500;
const SIDEBAR_MIN_WIDTH = 120;
const LIST_MIN_WIDTH = 176;
const READING_MIN_WIDTH = 192;
const STACKED_MIN_HEIGHT = 96;
const RESIZE_STEP = 16;

type MailPane = 'sidebar' | 'listWidth' | 'listHeight';

interface PaneSize {
  readonly pane: MailPane;
  readonly size: number;
}

interface PaneLayout extends PaneSize {
  readonly min: number;
  readonly max: number;
}

/** 邮件：邮箱侧栏、邮件列表与阅读区，可标旗、回复、转发；邮件和已读、旗标都存在本地库里。 */
@Component({
  selector: 'app-mail',
  imports: [ContextMenuTrigger, Icon, TrafficLights, LucideFlag, LucideForward, LucideReply],
  providers: [ContentActions],
  host: { style: 'display: contents' },
  templateUrl: './mail.html',
  styleUrls: ['./mail.scss', './mail-list.scss']
})
export class MailApp {
  private readonly data = inject(DesktopData);
  private readonly injector = inject(Injector);
  private readonly toast = inject(Toast);
  private readonly wm = inject(WindowManager);
  private readonly win = inject(DesktopWindow);
  private readonly popover = inject(PopoverService);
  private readonly searchField = viewChild.required<ElementRef<HTMLInputElement>>('search');
  private readonly searchButton = viewChild.required<ElementRef<HTMLButtonElement>>('searchButton');
  private readonly layout = viewChild.required<ElementRef<HTMLDivElement>>('layout');
  private readonly content = viewChild.required<ElementRef<HTMLDivElement>>('content');
  private readonly layoutWidth = signal(this.win.initialBox.width);
  private readonly contentHeight = signal(0);
  private readonly paneSizes = signal<Partial<Record<MailPane, number>>>({});
  private readonly panePreview = signal<PaneSize | null>(null);
  private paneDrag: (PaneSize & { pointerId: number; position: number }) | null = null;

  protected readonly composer = inject(MailComposer);
  protected readonly i18n = useI18n();
  protected readonly sidebarOpen = signal(true);
  protected readonly stacked = computed(() => this.layoutWidth() < STACKED_WIDTH);
  protected readonly sidebarPane = computed(() => {
    const width = this.layoutWidth();
    const min = Math.min(SIDEBAR_MIN_WIDTH, Math.floor(width / 2));
    const reserved = READING_MIN_WIDTH + (this.stacked() ? 0 : LIST_MIN_WIDTH);
    const max = Math.max(min, width - reserved);
    return this.paneLayout('sidebar', clamp(Math.round(width * 0.2), SIDEBAR_MIN_WIDTH, 196), min, max);
  });
  protected readonly listPane = computed(() => {
    if (this.stacked()) {
      const height = this.contentHeight();
      const min = Math.min(STACKED_MIN_HEIGHT, Math.floor(height / 2));
      return this.paneLayout('listHeight', Math.round(height * 0.44), min, height - min);
    }
    const width = this.layoutWidth();
    const sidebar = this.sidebarOpen() ? this.sidebarPane().size : 0;
    return this.paneLayout(
      'listWidth',
      clamp(Math.round(width * 0.34), LIST_MIN_WIDTH, 344),
      LIST_MIN_WIDTH,
      width - sidebar - READING_MIN_WIDTH
    );
  });
  protected readonly searchOpen = signal(false);
  protected readonly query = signal('');
  protected readonly error = signal('');
  protected readonly savingFlag = signal(false);
  protected readonly draftsMailbox = DRAFTS_MAILBOX;
  protected readonly actions = inject(ContentActions);
  protected readonly boxes = liveQuery(
    () => MailMailbox.findAll({ where: ALL_ROWS, orderBy: [{ field: 'position', sort: 'asc' }] }),
    [],
    MailMailbox
  );
  protected readonly mails = liveQuery(
    () => MailMessage.findAll({ where: ALL_ROWS, orderBy: [{ field: 'position', sort: 'asc' }] }),
    [],
    MailMessage
  );
  protected readonly box = signal('Inbox');
  /** 选中的是当前邮箱列表里的第几封。 */
  protected readonly selection = signal(0);

  /** 当前邮箱里的邮件：Flagged 汇集各邮箱里打了旗的，其余邮箱只看放在里面的。 */
  protected readonly list = computed(() =>
    mailsIn(this.mails(), this.box()).filter(mail => mailMatches(mail, this.query()))
  );
  /** 阅读区显示的邮件；选中项落在列表外（取消旗标后）就退回第一封。 */
  protected readonly current = computed<MailMessage | undefined>(() => this.list()[this.selection()] ?? this.list()[0]);

  constructor() {
    const menus = inject(DesktopMenus);
    this.win.setMenus(
      computed(() =>
        menus.standard(
          'mail',
          {
            [this.i18n.t('shell.menu.sectionFile')]: [
              { id: 'n', label: this.i18n.t('apps.mail.newMessage'), key: '⌘N', run: () => this.compose() },
              { id: 'f', label: this.i18n.t('shell.menu.find'), key: '⌘F', run: () => this.focusSearch() },
              { id: 'w', label: this.i18n.t('shell.menu.closeWindow'), key: '⌘W', run: () => this.wm.closeFront() }
            ],
            [this.i18n.t('apps.mail.sectionMessage')]: [
              {
                id: 'u',
                label: this.i18n.t('apps.mail.markAsUnread'),
                key: '⇧⌘U',
                disabled: !this.current(),
                run: () => void this.markUnread()
              },
              {
                id: 't',
                label: this.i18n.t('shell.menu.moveToTrash'),
                key: '⌘⌫',
                disabled: !this.current(),
                run: () => void this.moveToTrash()
              }
            ]
          },
          [
            this.i18n.t('shell.menu.sectionFile'),
            this.i18n.t('shell.menu.sectionEdit'),
            this.i18n.t('shell.menu.sectionView'),
            this.i18n.t('apps.mail.sectionMessage'),
            this.i18n.t('shell.menu.sectionWindow'),
            this.i18n.t('shell.menu.sectionHelp')
          ]
        )
      )
    );
    this.composer.bindWindow(this.win);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const layout = this.layout().nativeElement;
      const content = this.content().nativeElement;
      const observer = new ResizeObserver(() => {
        this.layoutWidth.set(layout.clientWidth);
        this.contentHeight.set(content.clientHeight);
      });
      observer.observe(layout);
      observer.observe(content);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected openBox(name: string): void {
    this.box.set(name);
    this.setQuery('');
  }

  protected setQuery(query: string): void {
    this.query.set(query);
    this.selection.set(0);
  }

  protected toggleSidebar(): void {
    this.sidebarOpen.update(open => !open);
  }

  protected startPaneResize(event: PointerEvent, layout: PaneLayout): void {
    if (event.button !== 0 || this.paneDrag) return;
    const handle = event.currentTarget as HTMLElement;
    event.preventDefault();
    handle.setPointerCapture(event.pointerId);
    handle.focus({ preventScroll: true });
    this.paneDrag = {
      pane: layout.pane,
      size: layout.size,
      pointerId: event.pointerId,
      position: layout.pane === 'listHeight' ? event.clientY : event.clientX
    };
  }

  protected movePaneResize(event: PointerEvent, layout: PaneLayout): void {
    const drag = this.paneDrag;
    if (drag?.pointerId !== event.pointerId || drag.pane !== layout.pane) return;
    const position = drag.pane === 'listHeight' ? event.clientY : event.clientX;
    this.panePreview.set({ pane: drag.pane, size: Math.round(drag.size + position - drag.position) });
  }

  protected endPaneResize(event: PointerEvent, layout: PaneLayout): void {
    const drag = this.paneDrag;
    if (drag?.pointerId !== event.pointerId) return;
    if (event.type === 'pointerup' && drag.pane === layout.pane && drag.size !== layout.size) {
      this.setPaneSize(layout.pane, layout.size);
    }
    this.paneDrag = null;
    this.panePreview.set(null);
  }

  protected resizePaneWithKeys(event: KeyboardEvent, layout: PaneLayout): void {
    if (this.paneDrag) return;
    const stacked = layout.pane === 'listHeight';
    let size: number;
    switch (event.key) {
      case stacked ? 'ArrowUp' : 'ArrowLeft':
        size = layout.size - RESIZE_STEP;
        break;
      case stacked ? 'ArrowDown' : 'ArrowRight':
        size = layout.size + RESIZE_STEP;
        break;
      case 'Home':
        size = layout.min;
        break;
      case 'End':
        size = layout.max;
        break;
      default:
        return;
    }
    event.preventDefault();
    const next = clamp(size, layout.min, layout.max);
    if (next !== layout.size) this.setPaneSize(layout.pane, next);
  }

  protected select(index: number): void {
    this.selection.set(index);
    const mail: MailMessage | undefined = this.list()[index];
    if (mail?.unread) void this.update(mail, { unread: false });
  }

  protected focusSearch(): void {
    if (this.searchOpen()) {
      this.searchField().nativeElement.focus({ preventScroll: true });
      return;
    }
    this.searchOpen.set(true);
    afterNextRender(
      { write: () => this.searchField().nativeElement.focus({ preventScroll: true }) },
      {
        injector: this.injector
      }
    );
  }

  protected closeSearch(): void {
    this.searchOpen.set(false);
    if (this.query()) this.setQuery('');
    afterNextRender(
      { write: () => this.searchButton().nativeElement.focus({ preventScroll: true }) },
      { injector: this.injector }
    );
  }

  /** 邮件列表方向键：上下移动选中项并把焦点带过去。 */
  protected rowKey(event: KeyboardEvent, index: number): void {
    const step =
      event.key === 'ArrowDown' ? 1
      : event.key === 'ArrowUp' ? -1
      : 0;
    if (!step) return;
    event.preventDefault();
    const target = clamp(index + step, 0, this.list().length - 1);
    this.select(target);
    const mail = this.list()[target];
    (event.currentTarget as HTMLElement).parentElement
      ?.querySelector<HTMLElement>(`[data-mail-id="${CSS.escape(mail.id)}"]`)
      ?.focus();
  }

  /** 右键菜单：回复、转发、标旗、标记未读与移到废纸篓。 */
  protected menu(event: ContextMenuRequest, mail: MailMessage): void {
    this.popover.contextMenu(
      event,
      [
        { id: 'r', label: this.i18n.t('apps.mail.reply'), run: () => this.reply(mail) },
        { id: 'f', label: this.i18n.t('apps.mail.forward'), run: () => this.forward(mail, mail.body) },
        '-',
        {
          id: 'g',
          label: mail.flagged ? this.i18n.t('apps.mail.removeFlag') : this.i18n.t('apps.mail.flag'),
          run: () => void this.setFlag(mail)
        },
        { id: 'u', label: this.i18n.t('apps.mail.markAsUnread'), run: () => void this.update(mail, { unread: true }) },
        '-',
        { id: 't', label: this.i18n.t('shell.menu.moveToTrash'), run: () => void this.trash(mail) }
      ],
      this.i18n.t('apps.mail.contextMenu')
    );
  }

  /** 标旗开关；右键菜单与工具栏按钮共用。 */
  protected async setFlag(mail: MailMessage): Promise<void> {
    const flagged = !mail.flagged;
    if (await this.update(mail, { flagged })) this.toast.show(flagged ? 'apps.mail.flagged' : 'apps.mail.flagRemoved');
  }

  /** 标记未读：⇧⌘U 与右键菜单共用。 */
  protected async markUnread(): Promise<void> {
    const mail = this.current();
    if (mail) await this.update(mail, { unread: true });
  }

  /** 移到废纸篓：⌘⌫ 与右键菜单共用。 */
  protected async moveToTrash(): Promise<void> {
    const mail = this.current();
    if (mail) await this.trash(mail);
  }

  protected compose(): void {
    this.composer.compose();
  }

  protected reply(mail: MailMessage | undefined): void {
    if (!mail) return;
    this.composer.compose(
      this.i18n.t('apps.mail.reSubject', { subject: mail.subject }),
      counterpartOf(mail),
      `\n\n${mail.sender}:\n${mail.body}`
    );
  }

  protected forward(mail: MailMessage | undefined, body?: string): void {
    if (!mail) return;
    this.composer.compose(
      this.i18n.t('apps.mail.fwdSubject', { subject: mail.subject }),
      '',
      printableText(this.messageContent(mail, body))
    );
  }

  protected async toggleFlag(): Promise<void> {
    const target = this.current();
    if (!target || this.savingFlag()) return;
    const flagged = !target.flagged;
    this.savingFlag.set(true);
    if (await this.update(target, { flagged }))
      this.toast.show(flagged ? 'apps.mail.flagged' : 'apps.mail.flagRemoved');
    this.savingFlag.set(false);
  }

  protected count(name: string): number {
    const matches = mailsIn(this.mails(), name);
    return name === 'Inbox' ? matches.filter(mail => mail.unread).length : matches.length;
  }

  /** 侧栏邮箱的显示名；`Sent` 显示本地归档名（mail-model 的 mailboxLabel）。 */
  protected mailboxLabel(name: string): string {
    return labelForMailbox(name, key => this.i18n.t(key));
  }

  /** 列表与阅读区里显示的对方；发出的邮件没填收件人时写明。 */
  protected party(mail: PartyFields): string {
    return partyOf(mail, key => this.i18n.t(key));
  }

  /** 阅读区与复制内容共用的正文格式，去掉不可见的边界空白。 */
  protected displayBody(body: string): string {
    return body.trim();
  }

  protected toolbarMenu(anchor: HTMLElement, event: MouseEvent): void {
    const mail = this.current();
    this.popover.menuUnder(
      anchor,
      [
        {
          id: 'flag',
          label: this.i18n.t('apps.mail.flag'),
          checked: mail?.flagged ?? false,
          disabled: this.savingFlag() || !mail,
          run: () => void this.toggleFlag()
        },
        {
          id: 'trash',
          label: this.i18n.t('shell.menu.moveToTrash'),
          disabled: !mail || mail.mailbox === 'Trash',
          run: () => void this.moveToTrash()
        },
        '-',
        ...this.shareItems()
      ],
      { keyboard: event.detail === 0, label: this.i18n.t('shell.menu.moreActions') }
    );
  }

  protected share(anchor: HTMLElement, event: MouseEvent): void {
    this.popover.menuUnder(anchor, this.shareItems(), {
      keyboard: event.detail === 0,
      label: this.i18n.t('apps.mail.sharingMenu')
    });
  }

  private shareItems(): MenuEntry[] {
    const mail = this.current();
    const content = mail && this.messageContent(mail);
    const disabled = !content || this.actions.busy();
    return [
      { id: 'r', label: this.i18n.t('apps.mail.reply'), disabled: !mail, run: () => this.reply(mail) },
      { id: 'f', label: this.i18n.t('apps.mail.forward'), disabled: !mail, run: () => this.forward(mail) },
      '-',
      {
        id: 'c',
        label: this.i18n.t('apps.mail.copyMessage'),
        disabled,
        run: () => content && this.actions.copy(printableText(content))
      },
      {
        id: 'p',
        label: this.i18n.t('apps.mail.print'),
        disabled,
        run: () => content && this.actions.print(content)
      }
    ];
  }

  private paneLayout(pane: MailPane, initial: number, min: number, max: number): PaneLayout {
    const preview = this.panePreview();
    const size = preview?.pane === pane ? preview.size : (this.paneSizes()[pane] ?? initial);
    return { pane, min, max, size: clamp(size, min, max) };
  }

  private setPaneSize(pane: MailPane, size: number): void {
    this.paneSizes.update(sizes => ({ ...sizes, [pane]: size }));
  }

  private messageContent(mail: MailMessage, body = this.displayBody(mail.body)): PrintableContent {
    return {
      title: mail.subject,
      paragraphs: [
        this.i18n.t('apps.mail.fromLine', { name: mail.sender }),
        this.i18n.t('apps.mail.toLabel', { name: mail.recipient }),
        mail.timeLabel,
        body
      ]
    };
  }

  private async trash(mail: MailMessage): Promise<void> {
    if (await this.update(mail, { mailbox: 'Trash' })) this.toast.show('apps.mail.movedToTrash');
  }

  private async update(mail: MailMessage, patch: Partial<MailMessage>): Promise<boolean> {
    this.error.set('');
    try {
      await (await this.data.repository(MailMessage)).update(mail, patch);
      return true;
    } catch (error) {
      this.error.set(localWriteFailureMessage(error));
      return false;
    }
  }
}
