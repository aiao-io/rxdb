import { computed, signal } from '@angular/core';
import { DEFAULT_LOCAL_CHAT_MODEL, THINKING_LOCAL_CHAT_MODEL, type LocalChatModelId } from './local-chat-models';

export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };
type ChatTurn = { prompt: string; reply: string; model: LocalChatModelId };
export type LocalChatConversation = { id: string; turns: readonly ChatTurn[] };
type ChatHistory = { active: number; conversations: readonly LocalChatConversation[] };
type ErrorReason = 'webgpu' | 'shader-f16' | 'load' | 'generate' | 'worker';

export interface LocalChatOptions {
  temperature: number;
  topP: number;
  maxTokens: number;
  thinking: boolean;
}

export const DEFAULT_LOCAL_CHAT_OPTIONS: Readonly<LocalChatOptions> = {
  temperature: 0.7,
  topP: 0.9,
  maxTokens: 384,
  thinking: false
};

type GenerationRequest = {
  type: 'generate';
  messages: ChatMessage[];
  options: Omit<LocalChatOptions, 'thinking'> & { thinking?: boolean };
};

export type ChatWorkerRequest = { type: 'load'; model: LocalChatModelId } | GenerationRequest | { type: 'stop' };

export type ChatWorkerEvent =
  | { type: 'progress'; progress: number }
  | { type: 'delta'; content: string }
  | { type: 'ready' }
  | { type: 'error'; reason: ErrorReason; detail: string };

export interface ChatWorker {
  onmessage: ((event: MessageEvent<ChatWorkerEvent>) => void) | null;
  onmessageerror: ((event: MessageEvent) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  postMessage(request: ChatWorkerRequest): void;
  terminate(): void;
}

export class ChatWorkerConnection {
  private closed = false;

  constructor(
    private readonly worker: ChatWorker,
    private readonly receive: (event: ChatWorkerEvent) => void
  ) {
    worker.onmessage = ({ data }) => {
      if (!this.closed) receive(data);
    };
    worker.onmessageerror = () => this.fail('');
    worker.onerror = event => {
      event.preventDefault();
      this.fail(event.message);
    };
  }

  post(request: ChatWorkerRequest): void {
    try {
      this.worker.postMessage(request);
    } catch (error) {
      this.fail(String(error));
    }
  }

  close(): void {
    this.closed = true;
    this.worker.onmessage = null;
    this.worker.onmessageerror = null;
    this.worker.onerror = null;
    this.worker.terminate();
  }

  private fail(detail: string): void {
    if (!this.closed) this.receive({ type: 'error', reason: 'worker', detail });
  }
}

type ChatState =
  | { kind: 'idle' | 'ready' | 'generating' | 'stopping' }
  | { kind: 'loading'; progress: number }
  | { kind: 'error'; reason: ErrorReason; detail: string };

export const CHAT_PROMPT_LIMIT = 1600;
const CONTEXT_CHARACTER_BUDGET = 2600;

export function readLocalChatReply(model: LocalChatModelId, reply: string): { answer: string; thought: string } {
  const text = reply.trimStart();
  if (model !== THINKING_LOCAL_CHAT_MODEL || !text.startsWith('<think>')) return { answer: reply, thought: '' };
  const body = text.slice('<think>'.length);
  const end = body.indexOf('</think>');
  return end < 0 ?
      { answer: '', thought: body.trim() }
    : {
        answer: body.slice(end + '</think>'.length).trimStart(),
        thought: body.slice(0, end).trim()
      };
}

function recentMessages(turns: readonly ChatTurn[], prompt: string): ChatMessage[] {
  let budget = CONTEXT_CHARACTER_BUDGET - prompt.length;
  const messages: ChatMessage[] = [{ role: 'user', content: prompt }];
  for (const { prompt: question, reply, model } of turns.toReversed()) {
    const answer = readLocalChatReply(model, reply).answer;
    if (!answer.trim()) continue;
    budget -= question.length + answer.length;
    if (budget < 0) break;
    messages.unshift({ role: 'user', content: question }, { role: 'assistant', content: answer });
  }
  return messages;
}

/** 一个窗口只保有一个 Worker。模型切换和关闭窗口同步丢弃旧 Worker 的结果。 */
export class LocalChatSession {
  private readonly modelId = signal<LocalChatModelId>(DEFAULT_LOCAL_CHAT_MODEL);
  private readonly phase = signal<ChatState>({ kind: 'idle' });
  private readonly history = signal<ChatHistory>({ active: 0, conversations: [{ id: '0', turns: [] }] });
  private worker?: ChatWorkerConnection;
  private pending?: GenerationRequest;

  readonly model = this.modelId.asReadonly();
  readonly state = this.phase.asReadonly();
  readonly conversations = computed(() => this.history().conversations);
  readonly activeChat = computed(() => this.conversations()[this.history().active]);
  readonly activeChatId = computed(() => this.activeChat().id);
  readonly turns = computed(() => this.activeChat().turns);
  readonly busy = computed(() => {
    const { kind } = this.state();
    return kind === 'loading' || kind === 'generating' || kind === 'stopping';
  });
  readonly canRetry = computed(() => this.state().kind === 'error' && this.pending !== undefined);

  constructor(private readonly createWorker: () => ChatWorker) {}

  select(model: LocalChatModelId): string | undefined {
    if (this.model() === model) return;
    const prompt = this.discardPendingTurn();
    this.dispose();
    this.modelId.set(model);
    return prompt;
  }

  retry(): void {
    if (this.canRetry()) this.load();
  }

  cancelLoading(): string | undefined {
    if (this.state().kind !== 'loading') return;
    const prompt = this.discardPendingTurn();
    this.dispose();
    return prompt;
  }

  send(input: string, options: Readonly<LocalChatOptions> = DEFAULT_LOCAL_CHAT_OPTIONS): boolean {
    const prompt = input.trim();
    if (this.busy() || !prompt || prompt.length > CHAT_PROMPT_LIMIT) return false;
    const { thinking, ...sampling } = options;
    const request: GenerationRequest = {
      type: 'generate',
      messages: recentMessages(this.turns(), prompt),
      options: this.model() === THINKING_LOCAL_CHAT_MODEL ? { ...sampling, thinking } : sampling
    };
    this.updateTurns(turns => [...turns, { prompt, reply: '', model: this.model() }]);
    if (this.worker && this.state().kind === 'ready') this.generate(this.worker, request);
    else {
      this.pending = request;
      this.load();
    }
    return true;
  }

  stop(): void {
    if (this.state().kind !== 'generating' || !this.worker) return;
    this.phase.set({ kind: 'stopping' });
    this.worker.post({ type: 'stop' });
  }

  newChat(): void {
    if (this.busy()) return;
    if (this.state().kind === 'error') this.dispose();
    const { conversations } = this.history();
    const index = conversations.length;
    this.history.set({ active: index, conversations: [...conversations, { id: String(index), turns: [] }] });
  }

  openChat(id: string): void {
    const { active, conversations } = this.history();
    const index = conversations.findIndex(chat => chat.id === id);
    if (this.busy() || index < 0 || index === active) return;
    if (this.state().kind === 'error') this.dispose();
    this.history.set({ active: index, conversations });
  }

  dispose(): void {
    this.pending = undefined;
    this.releaseWorker();
    this.phase.set({ kind: 'idle' });
  }

  private load(): void {
    this.phase.set({ kind: 'loading', progress: 0 });
    try {
      const worker = new ChatWorkerConnection(this.createWorker(), event => this.receive(worker, event));
      this.worker = worker;
      worker.post({ type: 'load', model: this.model() });
    } catch (error) {
      this.fail('worker', String(error));
    }
  }

  private discardPendingTurn(): string | undefined {
    if (!this.pending) return;
    const prompt = this.turns().at(-1)?.prompt;
    this.updateTurns(turns => turns.slice(0, -1));
    return prompt;
  }

  private generate(worker: ChatWorkerConnection, request: GenerationRequest): void {
    this.pending = undefined;
    this.phase.set({ kind: 'generating' });
    worker.post(request);
  }

  private receive(worker: ChatWorkerConnection, event: ChatWorkerEvent): void {
    switch (event.type) {
      case 'progress':
        this.phase.set({ kind: 'loading', progress: event.progress });
        break;
      case 'ready':
        if (this.pending) this.generate(worker, this.pending);
        else this.phase.set({ kind: 'ready' });
        break;
      case 'delta':
        if (this.state().kind === 'generating') this.append(event.content);
        break;
      case 'error':
        this.fail(event.reason, event.detail);
        break;
    }
  }

  private append(content: string): void {
    this.updateTurns(turns => {
      const index = turns.length - 1;
      const turn = turns[index];
      return turns.with(index, { ...turn, reply: turn.reply + content });
    });
  }

  private updateTurns(update: (turns: readonly ChatTurn[]) => readonly ChatTurn[]): void {
    const { active, conversations } = this.history();
    const chat = conversations[active];
    this.history.set({ active, conversations: conversations.with(active, { ...chat, turns: update(chat.turns) }) });
  }

  private fail(reason: ErrorReason, detail: string): void {
    this.releaseWorker();
    this.phase.set({ kind: 'error', reason, detail });
  }

  private releaseWorker(): void {
    this.worker?.close();
    this.worker = undefined;
  }
}
