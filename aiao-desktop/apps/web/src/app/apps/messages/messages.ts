import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  computed,
  effect,
  inject,
  signal,
  viewChild
} from '@angular/core';

import { useI18n } from '@aiao/rxdb-i18n-angular';
import { bindDrag } from '@ui-sdk/core';

import { localWriteFailureMessage } from '../../data/local-write-error';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { PopoverService, RETURNS_FOCUS } from '../../services/popover';
import { WindowManager } from '../../services/window-manager';
import { FocusTrap } from '../../shared/focus-trap';
import { clamp } from '../../shared/format';
import { Icon } from '../../shared/icon';
import { TrafficLights } from '../../shared/traffic-lights';
import { CHAT_PROMPT_LIMIT } from '../local-chat/local-chat-session';
import { MessageDrafts } from './message-drafts';
import { MESSAGES_MODEL, MessagesAssistant } from './messages-assistant';
import { MessagesDetails } from './messages-details';
import { Chat, LOCAL_ASSISTANT, unreadThreadIds } from './messages-model';
import { MessagesStore } from './messages-store';

const SIDEBAR_COMPACT_WIDTH = 74;
const SIDEBAR_MIN_WIDTH = 180;
const SIDEBAR_DEFAULT_WIDTH = 256;
const SIDEBAR_MAX_WIDTH = 400;
const THREAD_MIN_WIDTH = 280;
const SIDEBAR_SNAP_DISTANCE = 24;
const SIDEBAR_KEY_STEP = 16;

/** 信息保存在本地库，Aiao 会话的回复由设备上的模型生成。 */
@Component({
  selector: 'app-messages',
  imports: [FocusTrap, Icon, TrafficLights],
  providers: [MessagesStore],
  host: { style: 'display: contents' },
  templateUrl: './messages.html',
  styleUrl: './messages.scss'
})
export class MessagesApp {
  private readonly store = inject(MessagesStore);
  private readonly wm = inject(WindowManager);
  private readonly popover = inject(PopoverService);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly assistant = new MessagesAssistant(
    () => new Worker(new URL('../local-chat/local-chat.worker', import.meta.url), { type: 'module' })
  );
  private readonly replyWrite = signal<Promise<void> | null>(null);
  private readonly layout = viewChild.required<ElementRef<HTMLElement>>('layout');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  private readonly searchField = viewChild.required<ElementRef<HTMLInputElement>>('search');
  private readonly selectedId = signal<string | null>(null);
  /** 打开过的会话（选中即已读）。未读指示没有实体字段，是每个窗口自己的界面状态。 */
  private readonly opened = signal<ReadonlySet<string>>(new Set());
  private readonly layoutWidth = signal(0);
  private readonly sidebarSize = signal(SIDEBAR_DEFAULT_WIDTH);
  private readonly sidebarPreview = signal<number | null>(null);
  private expandedSidebarWidth = SIDEBAR_DEFAULT_WIDTH;
  private stopSidebarDrag: (() => void) | null = null;
  private creation: Promise<void> | null = null;

  protected readonly win = inject(DesktopWindow);
  protected readonly deleteMessageId = `${this.win.id}-delete-message`;
  protected readonly sidebarId = `${this.win.id}-conversations`;
  protected readonly sidebarMinWidth = SIDEBAR_COMPACT_WIDTH;
  protected readonly sidebarMaxWidth = computed(() =>
    clamp(this.layoutWidth() - THREAD_MIN_WIDTH, SIDEBAR_MIN_WIDTH, SIDEBAR_MAX_WIDTH)
  );
  protected readonly sidebarWidth = computed(() =>
    Math.min(this.sidebarPreview() ?? this.sidebarSize(), this.sidebarMaxWidth())
  );
  protected readonly sidebarCompact = computed(() => this.sidebarWidth() === SIDEBAR_COMPACT_WIDTH);
  protected readonly i18n = useI18n();
  protected readonly drafts = new MessageDrafts(
    message => this.store.append(message),
    undefined,
    key => this.i18n.t(key)
  );
  protected readonly query = signal('');
  protected readonly creating = signal(false);
  protected readonly error = signal('');
  protected readonly replying = signal(false);
  protected readonly replyWriteError = signal('');
  protected readonly model = MESSAGES_MODEL;
  protected readonly promptLimit = CHAT_PROMPT_LIMIT;
  /** 等确认删除的会话。 */
  protected readonly confirmDelete = signal<Chat | null>(null);
  protected readonly unreadIds = computed(() => {
    const all = unreadThreadIds(this.store.chats());
    const opened = this.opened();
    return new Set([...all].filter(id => !opened.has(id)));
  });
  protected readonly conversations = computed<readonly Chat[]>(() => {
    const chats = this.store.chats();
    const ids = new Set(chats.map(chat => chat.id));
    const missing = this.drafts.rows().filter(draft => !ids.has(draft.threadId));
    return [
      ...chats,
      ...missing.map(draft => ({
        id: draft.threadId,
        name: this.i18n.t('apps.messages.unavailableConversation'),
        color: '#626267',
        time: '',
        group: false,
        messages: []
      }))
    ];
  });
  protected readonly chat = computed<Chat | undefined>(() => {
    const chats = this.conversations();
    return chats.find(chat => chat.id === this.selectedId()) ?? chats[0];
  });
  protected readonly currentDraft = computed(() => this.drafts.get(this.chat()?.id ?? ''));
  protected readonly assistantSelected = computed(() => this.chat()?.id === LOCAL_ASSISTANT.id);
  protected readonly awaitingReply = computed(
    () =>
      this.assistantSelected() &&
      !this.replying() &&
      !this.currentDraft()?.saving &&
      this.chat()?.messages.at(-1)?.from === 'me'
  );
  protected readonly downloadProgress = computed(() => {
    const state = this.assistant.state();
    return state.kind === 'loading' ? { percent: Math.round(state.progress * 100) } : null;
  });
  protected readonly assistantError = computed(() => {
    const state = this.assistant.state();
    if (state.kind !== 'error') return '';
    if (state.reason === 'webgpu' || state.reason === 'shader-f16') return this.i18n.t('apps.messages.assistantGpu');
    return this.i18n.t(
      state.reason === 'load' ? 'apps.messages.assistantLoadError' : 'apps.messages.assistantReplyError'
    );
  });
  protected readonly rows = computed(() => {
    const query = this.query().toLowerCase();
    return this.conversations()
      .map((chat, index) => ({
        chat,
        index,
        last: chat.messages.at(-1)?.text ?? '',
        draft: this.drafts.get(chat.id)?.text ?? ''
      }))
      .filter(
        ({ chat, draft }) =>
          !query ||
          `${chat.name} ${draft}`.toLowerCase().includes(query) ||
          chat.messages.some(message => message.text.toLowerCase().includes(query))
      );
  });
  protected readonly thread = computed(() => {
    const messages = this.chat()?.messages ?? [];
    return messages.map((message, i) => ({
      me: message.from === 'me',
      tail: i === messages.length - 1 || messages[i + 1].from !== message.from,
      text: message.text
    }));
  });

  constructor() {
    const menus = inject(DesktopMenus);
    this.layoutWidth.set(this.win.box().width);
    this.win.setMenus(
      computed(() =>
        menus.standard('messages', {
          [this.i18n.t('shell.menu.sectionFile')]: [
            { id: 'n', label: this.i18n.t('apps.messages.newMessage'), key: '⌘N', run: () => void this.create() },
            { id: 'f', label: this.i18n.t('shell.menu.find'), key: '⌘F', run: () => this.focusSearch() },
            { id: 'w', label: this.i18n.t('shell.menu.closeWindow'), key: '⌘W', run: () => this.wm.closeFront() }
          ]
        })
      )
    );
    this.win.confirmClose = () => this.confirmClose();
    effect(() => {
      const first = this.store.chats()[0];
      if (first && this.selectedId() === null) {
        this.selectedId.set(first.id);
        this.markRead(first.id);
      }
    });
    const pendingWrite = computed(() => this.drafts.pending() || this.creating() || this.replyWrite() !== null);
    effect(() => this.win.hasUnsavedChanges.set(pendingWrite()));
    afterRenderEffect(() => {
      this.thread();
      const body = this.body().nativeElement;
      body.scrollTop = body.scrollHeight;
    });
    afterNextRender({
      read: () => {
        const layout = this.layout().nativeElement;
        const observer = new ResizeObserver(() => this.layoutWidth.set(layout.clientWidth));
        observer.observe(layout);
        this.destroyRef.onDestroy(() => observer.disconnect());
      }
    });
    const beforeUnload = (event: BeforeUnloadEvent): void => {
      if (!pendingWrite()) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', beforeUnload);
    this.destroyRef.onDestroy(() => {
      this.stopSidebarDrag?.();
      window.removeEventListener('beforeunload', beforeUnload);
      this.win.confirmClose = null;
      this.win.hasUnsavedChanges.set(false);
      this.assistant.dispose();
      this.drafts.dispose();
    });
  }

  protected select(id: string): void {
    if (!this.win.closePending()) {
      this.selectedId.set(id);
      this.markRead(id);
    }
  }

  /** ⌘F：焦点交给会话搜索框。 */
  protected focusSearch(): void {
    const field = this.searchField().nativeElement;
    if (!this.sidebarCompact()) {
      field.focus();
      return;
    }
    this.setSidebarWidth(this.expandedSidebarWidth);
    afterNextRender({ write: () => field.focus() }, { injector: this.injector });
  }

  protected startSidebarDrag(event: PointerEvent): void {
    if (event.button !== 0 || !event.isPrimary || this.stopSidebarDrag) return;
    const handle = event.currentTarget as HTMLElement;
    const initialWidth = this.sidebarWidth();
    const snapWidth =
      this.sidebarCompact() ? SIDEBAR_COMPACT_WIDTH + SIDEBAR_SNAP_DISTANCE : SIDEBAR_MIN_WIDTH - SIDEBAR_SNAP_DISTANCE;
    event.preventDefault();
    handle.focus({ preventScroll: true });
    this.stopSidebarDrag = bindDrag(handle, event, {
      cancelOnEscape: true,
      onMove: ({ x }) => {
        const width = Math.round(initialWidth + x - event.clientX);
        this.sidebarPreview.set(width <= snapWidth ? SIDEBAR_COMPACT_WIDTH : Math.max(SIDEBAR_MIN_WIDTH, width));
      },
      onEnd: (_event, canceled) => {
        const width = this.sidebarWidth();
        if (!canceled && width !== initialWidth) this.setSidebarWidth(width);
        this.sidebarPreview.set(null);
        this.stopSidebarDrag = null;
      }
    });
  }

  protected resizeSidebarWithKeys(event: KeyboardEvent): void {
    if (this.stopSidebarDrag) return;
    const width = this.sidebarWidth();
    switch (event.key) {
      case 'ArrowLeft':
        this.setSidebarWidth(width <= SIDEBAR_MIN_WIDTH ? SIDEBAR_COMPACT_WIDTH : width - SIDEBAR_KEY_STEP);
        break;
      case 'ArrowRight':
        this.setSidebarWidth(width + SIDEBAR_KEY_STEP);
        break;
      case 'Home':
        this.setSidebarWidth(SIDEBAR_COMPACT_WIDTH);
        break;
      case 'End':
        this.setSidebarWidth(this.sidebarMaxWidth());
        break;
      case 'Enter':
        this.setSidebarWidth(this.sidebarCompact() ? this.expandedSidebarWidth : SIDEBAR_COMPACT_WIDTH);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  /** 把会话记为已读（右键「Mark as Read」与选中会话共用）。 */
  protected markRead(id: string): void {
    this.opened.update(opened => new Set(opened).add(id));
  }

  /** 会话列表方向键：上下移动选中项并把焦点带过去。 */
  protected rowKey(event: KeyboardEvent, id: string): void {
    const step =
      event.key === 'ArrowDown' ? 1
      : event.key === 'ArrowUp' ? -1
      : 0;
    if (!step) return;
    event.preventDefault();
    const list = this.rows();
    const index = list.findIndex(row => row.chat.id === id);
    const target = list[index + step];
    if (!target) return;
    this.select(target.chat.id);
    (event.currentTarget as HTMLElement).parentElement
      ?.querySelector<HTMLElement>(`[data-cid="${CSS.escape(target.chat.id)}"]`)
      ?.focus();
  }

  /** 会话行的右键菜单。 */
  protected menu(event: MouseEvent, id: string): void {
    const conversation = this.store.chats().find(item => item.id === id);
    if (!conversation) return;
    this.popover.contextMenu(
      event,
      [
        {
          id: 'r',
          label: this.i18n.t('apps.messages.markAsRead'),
          disabled: !this.unreadIds().has(id),
          run: () => this.markRead(id)
        },
        '-',
        {
          id: 'd',
          label: this.i18n.t('apps.messages.deleteConversation'),
          disabled:
            this.drafts.get(id)?.saving ||
            (id === LOCAL_ASSISTANT.id && (this.replying() || !conversation.messages.length)),
          run: () => this.confirmDelete.set(conversation)
        }
      ],
      this.i18n.t('apps.messages.contextMenu')
    );
  }

  protected cancelDelete(): void {
    this.confirmDelete.set(null);
  }

  protected async deleteChat(): Promise<void> {
    const chat = this.confirmDelete();
    this.confirmDelete.set(null);
    if (!chat) return;
    try {
      this.drafts.discard(chat.id);
      await this.store.remove(chat.id);
      if (this.selectedId() === chat.id) this.selectedId.set(null);
      this.markRead(chat.id);
    } catch (error) {
      this.error.set(localWriteFailureMessage(error, (key: string) => this.i18n.t(key)));
    }
  }

  protected edit(text: string): void {
    const chat = this.chat();
    if (!chat || this.win.closePending()) return;
    this.error.set('');
    this.drafts.edit(chat.id, chat.id === LOCAL_ASSISTANT.id ? text.slice(0, CHAT_PROMPT_LIMIT) : text);
  }

  protected enter(event: Event): void {
    if (!(event instanceof KeyboardEvent) || event.isComposing) return;
    event.preventDefault();
    void this.send();
  }

  protected async send(): Promise<void> {
    const chat = this.chat();
    const draft = this.currentDraft();
    if (!chat || !draft?.text.trim() || draft.saving || this.win.closePending()) return;
    const assistant = chat.id === LOCAL_ASSISTANT.id;
    if (assistant && this.replying()) return;
    this.error.set('');
    this.field().nativeElement.focus();
    const saved = await this.drafts.save(chat.id);
    if (assistant && saved) await this.reply(draft.id);
  }

  protected async reply(promptId?: string): Promise<void> {
    if (this.replying() || this.win.closePending() || this.destroyRef.destroyed) return;
    this.replying.set(true);
    this.replyWriteError.set('');
    try {
      const history = await this.store.assistantHistory();
      if (
        !history ||
        (promptId && history.promptId !== promptId) ||
        this.win.closePending() ||
        this.destroyRef.destroyed
      )
        return;
      const text = await this.assistant.reply(history.lines);
      if (!text || this.win.closePending() || this.destroyRef.destroyed) return;
      const write = this.store.appendReply(history.promptId, text);
      this.replyWrite.set(write);
      await write;
    } catch (error) {
      this.replyWriteError.set(localWriteFailureMessage(error, (key: string) => this.i18n.t(key)));
    } finally {
      this.replyWrite.set(null);
      this.replying.set(false);
    }
  }

  protected cancelDownload(): void {
    this.assistant.cancelLoading();
    this.field().nativeElement.focus();
  }

  protected create(): Promise<void> {
    if (this.creation) return this.creation;
    if (this.win.closePending()) return Promise.resolve();
    this.creating.set(true);
    this.error.set('');
    this.creation = this.store
      .create()
      .then(
        id => {
          this.query.set('');
          this.selectedId.set(id);
          this.field().nativeElement.focus();
        },
        error => this.error.set(localWriteFailureMessage(error, (key: string) => this.i18n.t(key)))
      )
      .finally(() => {
        this.creating.set(false);
        this.creation = null;
      });
    return this.creation;
  }

  protected details(anchor: HTMLElement): void {
    const chat = this.chat();
    if (!chat) return;
    const bounds = anchor.getBoundingClientRect();
    this.popover.openComponent(
      MessagesDetails,
      {
        x: bounds.left,
        y: bounds.bottom + 6,
        origin: 'top left',
        focus: true,
        onClose: reason => {
          if (RETURNS_FOCUS.has(reason)) anchor.focus();
        }
      },
      { chat }
    );
  }

  protected attach(anchor: HTMLElement): void {
    this.popover.menuUnder(
      anchor,
      [
        {
          id: 'p',
          label: this.i18n.t('apps.messages.openPhotos'),
          icon: 'g-gallery',
          run: () => this.wm.open('photos')
        },
        {
          id: 's',
          label: this.i18n.t('apps.messages.insertThumbsUp'),
          icon: 'g-star',
          run: () => this.insert('👍')
        },
        {
          id: 'a',
          label: this.i18n.t('apps.messages.openVoiceMemos'),
          icon: 'g-vol-hi',
          run: () => this.wm.open('voice')
        },
        '-',
        { id: 'f', label: this.i18n.t('apps.messages.fileSendingUnavailable'), disabled: true }
      ],
      { keyboard: true, label: this.i18n.t('apps.messages.localConversationActions') }
    );
  }

  private setSidebarWidth(width: number): void {
    const size = width === SIDEBAR_COMPACT_WIDTH ? width : clamp(width, SIDEBAR_MIN_WIDTH, this.sidebarMaxWidth());
    if (size > SIDEBAR_COMPACT_WIDTH) this.expandedSidebarWidth = size;
    this.sidebarSize.set(size);
  }

  private async confirmClose(): Promise<boolean> {
    await Promise.allSettled([this.creation, this.drafts.settle(), this.replyWrite()]);
    return true;
  }

  private insert(text: string): void {
    this.edit((this.currentDraft()?.text ?? '') + text);
    this.field().nativeElement.focus();
  }
}
