import { signal } from '@angular/core';

import { USER_PROFILE } from '../../shared/user-profile';
import { LOCAL_CHAT_MODELS } from '../local-chat/local-chat-models';
import {
  ChatWorkerConnection,
  DEFAULT_LOCAL_CHAT_OPTIONS,
  type ChatMessage,
  type ChatWorker,
  type ChatWorkerEvent
} from '../local-chat/local-chat-session';
import { LOCAL_ASSISTANT, type ChatLine } from './messages-model';

export const MESSAGES_MODEL = LOCAL_CHAT_MODELS[0];
const CONTEXT_BUDGET = 2600;
const SAMPLING = {
  temperature: 0.2,
  topP: DEFAULT_LOCAL_CHAT_OPTIONS.topP,
  maxTokens: DEFAULT_LOCAL_CHAT_OPTIONS.maxTokens
};

type InferenceError = Extract<ChatWorkerEvent, { type: 'error' }>['reason'];
type AssistantState =
  | { kind: 'idle' | 'generating' }
  | { kind: 'loading'; progress: number }
  | { kind: 'error'; reason: InferenceError };

const IDENTITY = [
  `You are ${LOCAL_ASSISTANT.name}, the local chat assistant. Your name is ${LOCAL_ASSISTANT.name}.`,
  `The person you are talking to is named ${USER_PROFILE.name}.`,
  'Answer in the language of the latest user message.'
].join(' ');

function recentMessages(history: readonly ChatLine[]): ChatMessage[] {
  let budget = CONTEXT_BUDGET;
  const messages: ChatMessage[] = [];
  for (const line of history.toReversed()) {
    budget -= line.text.length;
    if (budget < 0) break;
    messages.unshift({ role: line.from === 'me' ? 'user' : 'assistant', content: line.text });
  }
  if (messages[0]?.role === 'assistant') messages.shift();
  return [{ role: 'system', content: IDENTITY }, ...messages];
}

type ReplyJob = {
  readonly messages: ChatMessage[];
  readonly resolve: (reply: string | undefined) => void;
  text: string;
};

/** 使用已有推理 Worker，根据 Messages 本地记录生成一条回复。 */
export class MessagesAssistant {
  private readonly phase = signal<AssistantState>({ kind: 'idle' });
  private worker?: ChatWorkerConnection;
  private job?: ReplyJob;

  readonly state = this.phase.asReadonly();

  constructor(private readonly createWorker: () => ChatWorker) {}

  reply(history: readonly ChatLine[]): Promise<string | undefined> {
    if (this.job || history.at(-1)?.from !== 'me') return Promise.resolve(undefined);
    return new Promise(resolve => {
      this.job = { messages: recentMessages(history), resolve, text: '' };
      if (this.worker) this.generate(this.worker, this.job);
      else this.load();
    });
  }

  cancelLoading(): void {
    if (this.state().kind === 'loading') this.dispose();
  }

  dispose(): void {
    this.worker?.close();
    this.worker = undefined;
    this.job?.resolve(undefined);
    this.job = undefined;
    this.phase.set({ kind: 'idle' });
  }

  private load(): void {
    this.phase.set({ kind: 'loading', progress: 0 });
    try {
      const worker = new ChatWorkerConnection(this.createWorker(), event => this.receive(worker, event));
      this.worker = worker;
      worker.post({ type: 'load', model: MESSAGES_MODEL.id });
    } catch {
      this.fail('worker');
    }
  }

  private generate(worker: ChatWorkerConnection, job: ReplyJob): void {
    this.phase.set({ kind: 'generating' });
    worker.post({ type: 'generate', messages: job.messages, options: SAMPLING });
  }

  private receive(worker: ChatWorkerConnection, event: ChatWorkerEvent): void {
    const job = this.job;
    if (!job) return;
    switch (event.type) {
      case 'progress':
        this.phase.set({ kind: 'loading', progress: event.progress });
        break;
      case 'delta':
        job.text += event.content;
        break;
      case 'error':
        this.fail(event.reason);
        break;
      case 'ready':
        if (this.state().kind === 'loading') this.generate(worker, job);
        else this.finish(job);
        break;
    }
  }

  private finish(job: ReplyJob): void {
    const text = job.text.trim();
    if (!text) {
      this.fail('generate');
      return;
    }
    this.job = undefined;
    this.phase.set({ kind: 'idle' });
    job.resolve(text);
  }

  private fail(reason: InferenceError): void {
    this.dispose();
    this.phase.set({ kind: 'error', reason });
  }
}
