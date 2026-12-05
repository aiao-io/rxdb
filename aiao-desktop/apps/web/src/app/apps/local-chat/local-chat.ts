import {
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { Button } from '@ui-sdk/angular/button';
import { Listbox, ListboxItem } from '@ui-sdk/angular/listbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@ui-sdk/angular/select';
import { Textarea } from '@ui-sdk/angular/textarea';
import { Icon } from '../../shared/icon';
import { TrafficLights } from '../../shared/traffic-lights';
import { useLocalChatI18n } from './local-chat-catalog';
import { LOCAL_CHAT_MODELS, THINKING_LOCAL_CHAT_MODEL, type LocalChatModelId } from './local-chat-models';
import {
  CHAT_PROMPT_LIMIT,
  DEFAULT_LOCAL_CHAT_OPTIONS,
  LocalChatSession,
  readLocalChatReply,
  type LocalChatOptions
} from './local-chat-session';
import { LocalChatSettings } from './local-chat-settings';

@Component({
  selector: 'app-local-chat',
  imports: [
    Button,
    Icon,
    Listbox,
    ListboxItem,
    LocalChatSettings,
    Select,
    SelectContent,
    SelectItem,
    SelectItemIndicator,
    SelectLabel,
    SelectTrigger,
    SelectValue,
    Textarea,
    TrafficLights
  ],
  templateUrl: './local-chat.html',
  styleUrl: './local-chat.scss'
})
export class LocalChatApp {
  private readonly transcript = viewChild<ElementRef<HTMLElement>>('transcript');
  private readonly composer = viewChild<ElementRef<HTMLTextAreaElement>>('composer');
  private readonly drafts = signal<ReadonlyMap<string, string>>(new Map());
  private readonly modelOptions = signal<Readonly<Partial<Record<LocalChatModelId, LocalChatOptions>>>>({});
  private followReply = true;

  protected readonly i18n = useLocalChatI18n();
  protected readonly models = LOCAL_CHAT_MODELS;
  protected readonly modelItems = this.models.map(model => ({ value: model.id, label: model.name }));
  protected readonly modelNames = new Map(this.models.map(model => [model.id, model.name]));
  protected readonly promptLimit = CHAT_PROMPT_LIMIT;
  protected readonly settingsOpen = signal(false);
  protected readonly session = new LocalChatSession(
    () => new Worker(new URL('./local-chat.worker', import.meta.url), { type: 'module' })
  );
  protected readonly draft = computed(() => this.drafts().get(this.session.activeChatId()) ?? '');
  protected readonly options = computed(() => this.modelOptions()[this.session.model()] ?? DEFAULT_LOCAL_CHAT_OPTIONS);
  protected readonly chatList = computed(() =>
    this.session
      .conversations()
      .toReversed()
      .map(chat => ({
        id: chat.id,
        title: chat.turns[0]?.prompt.replace(/\s+/g, ' ') || this.i18n.t('localChat.untitled')
      }))
  );
  protected readonly canThink = computed(() => this.session.model() === THINKING_LOCAL_CHAT_MODEL);
  protected readonly canSend = computed(() => !this.session.busy() && !!this.draft().trim());
  protected readonly readReply = readLocalChatReply;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.session.dispose());
    afterRenderEffect(() => {
      this.session.turns();
      const transcript = this.transcript()?.nativeElement;
      if (transcript && this.followReply) transcript.scrollTop = transcript.scrollHeight;
    });
  }

  protected select(value: string): void {
    const model = this.models.find(model => model.id === value);
    if (!model) return;
    const prompt = this.session.select(model.id);
    if (prompt && !this.draft()) this.editDraft(prompt);
  }

  protected cancelLoading(): void {
    const prompt = this.session.cancelLoading();
    if (prompt) this.editDraft(prompt);
    this.composer()?.nativeElement.focus();
  }

  protected editOptions(options: LocalChatOptions): void {
    this.modelOptions.update(values => ({ ...values, [this.session.model()]: options }));
  }

  protected editDraft(value: string): void {
    this.drafts.update(drafts => new Map(drafts).set(this.session.activeChatId(), value));
  }

  protected openChat(value: string | string[] | null | undefined): void {
    if (typeof value !== 'string') return;
    this.followReply = true;
    this.session.openChat(value);
  }

  protected newChat(): void {
    this.followReply = true;
    this.session.newChat();
    this.composer()?.nativeElement.focus();
  }

  protected submit(event: SubmitEvent): void {
    event.preventDefault();
    if (this.session.busy()) this.session.stop();
    else this.send();
  }

  protected enter(event: Event): void {
    if (!(event instanceof KeyboardEvent) || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    this.send();
  }

  protected onScroll(event: Event): void {
    const element = event.currentTarget as HTMLElement;
    this.followReply = element.scrollHeight - element.scrollTop - element.clientHeight < 24;
  }

  private send(): void {
    if (!this.session.send(this.draft(), this.options())) return;
    this.followReply = true;
    this.editDraft('');
  }
}
