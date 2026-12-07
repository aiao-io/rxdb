import { InjectionToken, inject, signal } from '@angular/core';
import { GatewayConnections, type GatewayConnection, type GatewayLoss } from '../../services/gateway-connections';
import type { RemoteTarget } from '../../services/remote-targets';

interface RepositoryIdentity {
  readonly origin: string;
  readonly branch: string;
  readonly baseCommit: string;
}

interface ToolCall {
  readonly input?: string;
  readonly summary?: string;
  readonly id: string;
  readonly name: string;
  readonly status: 'toolRunning' | 'toolDone' | 'toolFailed' | 'toolInterrupted';
}

interface Reply {
  readonly thinking?: readonly string[];
  readonly sessionId?: string;
  readonly reason?: string;
  readonly detail?: string;
  readonly prompt: string;
  readonly text: string;
  readonly usage?: { input: number; output: number };
  readonly tools?: readonly ToolCall[];
  readonly result?: 'complete' | 'failed' | 'cancelled' | 'disconnected';
}

interface Choice {
  readonly label: string;
  readonly description: string;
}
interface Question {
  readonly question: string;
  readonly multiSelect: boolean;
  readonly options: readonly Choice[];
}
interface Pending {
  readonly id: string;
  readonly questions: readonly Question[];
  readonly file?: { readonly name: string; readonly content: string; readonly operation?: 'check' };
}

const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const repositoryIdentity = (value: unknown): value is RepositoryIdentity =>
  record(value) &&
  typeof value['origin'] === 'string' &&
  /^https:\/\/github\.com\/[a-z\d-]+\/[a-z\d_.-]+$/u.test(value['origin']) &&
  typeof value['branch'] === 'string' &&
  value['branch'].length > 0 &&
  typeof value['baseCommit'] === 'string' &&
  /^(?:[a-f\d]{40}|[a-f\d]{64})$/u.test(value['baseCommit']);

const replayTool = (v: unknown): v is ToolCall =>
  record(v) &&
  typeof v['id'] === 'string' &&
  typeof v['name'] === 'string' &&
  typeof v['input'] === 'string' &&
  (v['summary'] === undefined || typeof v['summary'] === 'string') &&
  (v['status'] === 'toolDone' || v['status'] === 'toolFailed' || v['status'] === 'toolInterrupted');
const choice = (v: unknown): v is Choice =>
  record(v) && typeof v['label'] === 'string' && typeof v['description'] === 'string';
const question = (v: unknown): v is Question =>
  record(v) &&
  typeof v['question'] === 'string' &&
  typeof v['multiSelect'] === 'boolean' &&
  Array.isArray(v['options']) &&
  v['options'].length > 0 &&
  v['options'].every(choice);

const failureReasons = new Set([
  'model_error',
  'driver_error',
  'missing_result',
  'error_during_execution',
  'error_max_turns',
  'error_max_budget_usd',
  'error_max_structured_output_retries'
]);

function readUsage(value: unknown): Reply['usage'] {
  if (!record(value) || typeof value['input'] !== 'number' || typeof value['output'] !== 'number') return;
  return { input: value['input'], output: value['output'] };
}

type Status =
  | 'disconnected'
  | 'connecting'
  | 'rejected'
  | 'unreachable'
  | 'connected'
  | 'running'
  | 'cancelled'
  | 'failed'
  | 'badPort'
  | 'targetDenied';

/** 本页只在内存中保留对话视图；不持久化网关凭据、问题或模型输出。 */
export class CodingSession {
  private connection?: GatewayConnection;
  private turnId?: string;
  private liveSession?: string;
  private conversationTarget: string | null = null;
  private recovery?: { target: string; session: string };
  private overlayAuthorized = false;
  private overlayRequest?: ReturnType<typeof Promise.withResolvers<Record<string, unknown>>>;
  private gatewayOrigin: string | null = null;
  private hostTicketRequest?: ReturnType<typeof Promise.withResolvers<{ token: string; expiresAt: number }>>;
  readonly canSyncOverlay = signal(false);
  readonly canInspect = signal(false);
  readonly repository = signal<RepositoryIdentity | null>(null);
  readonly repositoryStatus = signal<'idle' | 'loading' | 'missing' | 'unavailable'>('idle');
  readonly status = signal<Status>('disconnected');
  readonly recoveryMissing = signal(false);
  readonly targetId = signal<string | null>(null);
  readonly connectionId = signal<string | null>(null);
  readonly ready = signal(false);
  readonly busy = signal(false);
  readonly continuation = signal<string | null>(null);
  readonly replies = signal<readonly Reply[]>([]);
  readonly pending = signal<Pending | null>(null);

  readonly sessions = signal<readonly { id: string; title: string }[] | null>(null);
  readonly playback = signal<
    readonly {
      role: string;
      text: string;
      interrupted: boolean;
      outcome?: string;
      reason?: string;
      usage?: Reply['usage'];
      tools?: readonly ToolCall[];
      thinking?: readonly string[];
    }[]
  >([]);
  readonly selected = signal<string | null>(null);
  readonly loadingHistory = signal(false);
  readonly historyError = signal(false);
  readonly historyRetained = signal(false);
  readonly moreSessions = signal(false);
  readonly moreMessages = signal(false);

  constructor(private readonly gateways: GatewayConnections = new GatewayConnections()) {}

  canReuse(origin: string): boolean {
    return this.gateways.isPaired(origin);
  }

  /** 当前配对网关的精确来源；未连接时是 null。 */
  gatewayUrl(): string | null {
    return this.gatewayOrigin;
  }

  /** 向当前配对网关换发一张只接受指定来源工作台的一次性宿主票据。 */
  hostTicket(origin: string): Promise<{ token: string; expiresAt: number }> {
    if (!this.ready() || !this.gatewayOrigin) return Promise.reject(new Error('Gateway unavailable'));
    if (this.hostTicketRequest) return Promise.reject(new Error('Ticket pending'));
    const request = Promise.withResolvers<{ token: string; expiresAt: number }>();
    this.hostTicketRequest = request;
    const timeout = setTimeout(() => {
      if (this.hostTicketRequest !== request) return;
      this.hostTicketRequest = undefined;
      request.reject(new Error('Ticket timeout'));
    }, 10_000);
    void request.promise.finally(() => clearTimeout(timeout)).catch(() => undefined);
    this.send({ kind: 'host_ticket', origin });
    return request.promise;
  }

  pullOverlay(cursor?: string): Promise<Record<string, unknown>> {
    return this.requestOverlay({ kind: 'overlay_pull', repository: this.repository(), cursor });
  }

  readOverlay(path: string, version: string, offset: number, length: number): Promise<Record<string, unknown>> {
    return this.requestOverlay({ kind: 'overlay_read', path, version, offset, length });
  }

  confirmOverlay(
    repository: RepositoryIdentity,
    snapshot: { readonly cursor: string; readonly baseCommit: string }
  ): void {
    if (!this.canSyncOverlay() || this.repository() !== repository) return;
    if (repository.baseCommit !== snapshot.baseCommit) {
      this.repository.set({ ...repository, baseCommit: snapshot.baseCommit });
    }
    this.send({ kind: 'overlay_ack', cursor: snapshot.cursor });
  }

  inspectRepository(): void {
    if (!this.ready() || !this.canInspect() || this.repositoryStatus() === 'loading') return;
    this.repository.set(null);
    this.repositoryStatus.set('loading');
    this.send({ kind: 'repository' });
  }

  listSessions(offset = 0): void {
    if (!this.ready() || this.loadingHistory()) return;
    this.loadingHistory.set(true);
    this.historyError.set(false);
    this.send({ kind: 'sessions', offset });
  }

  readSession(id: string, offset = 0): void {
    if (!this.ready() || this.loadingHistory()) return;
    if (offset === 0) this.playback.set([]);
    this.selected.set(id);
    this.loadingHistory.set(true);
    this.historyError.set(false);
    this.send({ kind: 'messages', id, offset });
  }

  async connect(port: string, code: string): Promise<void> {
    this.disconnect();
    if (!/^[1-9]\d{0,4}$/u.test(port) || Number(port) > 65535) {
      this.selectTarget(null);
      this.status.set('badPort');
      return;
    }
    const origin = `http://127.0.0.1:${port}`;
    this.selectTarget(null, origin);
    return this.pair(origin, code, false);
  }

  async connectTarget(registry: { entries(): readonly RemoteTarget[] }, id: string, code: string): Promise<void> {
    this.disconnect();
    this.selectTarget(id);
    const target = registry.entries().find(entry => entry.id === id);
    if (!target?.capabilities.includes('coding')) {
      this.status.set('targetDenied');
      return;
    }
    this.overlayAuthorized = target.capabilities.includes('overlay');
    return this.pair(target.address, code, true);
  }

  disconnect(status: Status = 'disconnected'): void {
    this.overlayRequest?.reject(new Error('Overlay disconnected'));
    this.overlayRequest = undefined;
    this.hostTicketRequest?.reject(new Error('Gateway disconnected'));
    this.hostTicketRequest = undefined;
    this.gatewayOrigin = null;
    this.canSyncOverlay.set(false);
    this.overlayAuthorized = false;
    this.canInspect.set(false);
    this.repository.set(null);
    this.repositoryStatus.set('idle');
    this.connection?.close();
    this.connection = undefined;
    this.connectionId.set(null);
    if (this.busy()) this.update({ result: 'disconnected' });
    this.clearTurn();
    this.continuation.set(null);
    this.sessions.set(null);
    this.historyRetained.set(false);
    this.selected.set(null);
    this.playback.set([]);
    this.historyError.set(false);
    this.loadingHistory.set(false);
    this.moreMessages.set(false);
    this.moreSessions.set(false);
    this.replies.update(rows => rows.map(row => (row.sessionId ? { ...row, sessionId: undefined } : row)));
    this.ready.set(false);
    this.recoveryMissing.set(false);
    this.status.set(status);
  }

  submit(text: string): void {
    if (!this.ready() || this.busy() || !text.trim() || text.length > 8192) return;
    this.replies.update(rows => [...rows, { prompt: text, text: '' }]);
    this.busy.set(true);
    this.status.set('running');
    const resume = this.continuation();
    this.continuation.set(null);
    this.send(resume ? { kind: 'prompt', text, resume } : { kind: 'prompt', text });
  }

  answer(answers: Record<string, string | boolean> | null): void {
    const current = this.pending();
    if (!current) return;
    this.send({ kind: 'answer', turnId: this.turnId, questionId: current.id, answers });
    this.pending.set(null);
  }

  cancel(): void {
    if (this.turnId) this.send({ kind: 'cancel', turnId: this.turnId });
  }

  private selectTarget(id: string | null, conversationTarget = id): void {
    if (conversationTarget !== this.conversationTarget) {
      this.conversationTarget = conversationTarget;
      this.replies.set([]);
      this.recovery = undefined;
    }
    this.targetId.set(id);
  }

  private async pair(origin: string, code: string, reuse: boolean): Promise<void> {
    this.status.set('connecting');
    this.gatewayOrigin = origin;
    const connection = this.gateways.join(
      origin,
      code,
      'coding',
      {
        receive: frame => this.receive(frame),
        lost: reason => this.lost(reason)
      },
      reuse
    );
    if (!connection) return this.disconnect(code ? 'unreachable' : 'rejected');
    this.connection = connection;
    await connection.opened;
  }

  private lost(reason: GatewayLoss): void {
    const target = this.targetId();
    const session = this.liveSession ?? this.replies().at(-1)?.sessionId;
    if (target && session) this.recovery = { target, session };
    this.disconnect(this.ready() && reason === 'rejected' ? 'disconnected' : reason);
  }

  private async requestOverlay(frame: object): Promise<Record<string, unknown>> {
    const repository = this.repository();
    if (!this.canSyncOverlay() || !repository || this.overlayRequest) throw new Error('Overlay unavailable');
    const request = Promise.withResolvers<Record<string, unknown>>();
    this.overlayRequest = request;
    const timeout = setTimeout(() => this.disconnect('unreachable'), 30_000);
    try {
      this.send(frame);
      return await request.promise;
    } finally {
      clearTimeout(timeout);
      if (this.overlayRequest === request) this.overlayRequest = undefined;
    }
  }

  private send(frame: object): void {
    if (!this.connection?.send(frame)) this.disconnect();
  }

  private receive(frame: unknown): void {
    if (!record(frame)) return this.disconnect('failed');
    const kind = frame['kind'];
    if (kind === 'overlay_changes' || kind === 'overlay_content') return this.overlayRequest?.resolve(frame);
    if (kind === 'overlay_error') return this.overlayRequest?.reject(new Error('Overlay unavailable'));
    if (kind === 'host_ticket') {
      const request = this.hostTicketRequest;
      if (!request) return;
      this.hostTicketRequest = undefined;
      const token = frame['token'];
      const expiresAt = frame['expiresAt'];
      if (
        typeof token === 'string' &&
        token.length === 43 &&
        typeof expiresAt === 'number' &&
        Number.isSafeInteger(expiresAt)
      )
        request.resolve({ token, expiresAt });
      else request.reject(new Error('Ticket rejected'));
      return;
    }
    if (kind === 'repository') {
      if (!this.canInspect() || this.repositoryStatus() !== 'loading') return;
      const identity = frame['identity'];
      if (repositoryIdentity(identity)) {
        const { origin, branch, baseCommit } = identity;
        this.repository.set({ origin, branch, baseCommit });
        this.repositoryStatus.set('idle');
      } else this.repositoryStatus.set(identity === null ? 'missing' : 'unavailable');
      return;
    }
    if (kind === 'ready') {
      if (frame['codingDisabled'] === true) return this.disconnect('targetDenied');
      this.canSyncOverlay.set(this.overlayAuthorized && frame['overlaySync'] === true);
      this.canInspect.set(this.overlayAuthorized && frame['repositoryInspection'] === true);
      if (this.targetId() && !this.connectionId()) this.connectionId.set(crypto.randomUUID());
      this.historyRetained.set(frame['historyRetained'] === true);
      this.ready.set(true);
      this.status.set('connected');
      if (this.recovery && this.recovery.target === this.targetId()) this.listSessions();
      return;
    }
    if (kind === 'sessions' || kind === 'messages' || kind === 'history_error') return this.receiveHistory(frame);
    if (kind === 'error') {
      const reason = typeof frame['reason'] === 'string' ? frame['reason'] : undefined;
      if (reason === 'coding_disabled') return this.disconnect('targetDenied');
      /* 回合级错误不拆除连接：取消/完成竞态与过期回答直接忽略，其余把当前回合标失败。 */
      if (reason === 'unknown_turn' || reason === 'unknown_question' || reason === 'invalid_answers' || reason === 'turn_active')
        return;
      if (this.busy()) {
        this.update({ result: 'failed' });
        this.clearTurn();
        this.status.set('failed');
      }
      return;
    }
    if (!this.busy() || typeof frame['turnId'] !== 'string') return;
    if (kind === 'started') {
      this.turnId = frame['turnId'];
      this.liveSession = typeof frame['sessionId'] === 'string' ? frame['sessionId'] : undefined;
      return;
    }
    if (frame['turnId'] !== this.turnId) return;
    if (kind === 'question') return this.showQuestion(frame);
    if (kind === 'question_closed') {
      if (this.pending()?.id === frame['questionId']) this.pending.set(null);
      return;
    }
    if (kind === 'tool_use' || kind === 'tool_result') return this.toolEvent(frame);
    if (kind === 'thinking' && typeof frame['text'] === 'string' && typeof frame['start'] === 'boolean') {
      const blocks = this.replies().at(-1)?.thinking ?? [];
      const text = frame['text'];
      if (frame['start']) this.update({ thinking: [...blocks, text] });
      else if (blocks.length) this.update({ thinking: [...blocks.slice(0, -1), blocks.at(-1) + text] });
      return;
    }
    if (kind === 'text' && typeof frame['text'] === 'string')
      this.update({ text: (this.replies().at(-1)?.text ?? '') + frame['text'] });
    if (kind === 'failed' || kind === 'cancelled') {
      const reason = frame['reason'];
      const sessionId = typeof frame['sessionId'] === 'string' ? frame['sessionId'] : undefined;
      const detail = typeof frame['detail'] === 'string' && frame['detail'] ? frame['detail'] : undefined;
      this.update({
        result: kind,
        reason: kind === 'failed' && typeof reason === 'string' && failureReasons.has(reason) ? reason : undefined,
        usage: readUsage(frame['usage']),
        ...(sessionId && { sessionId }),
        ...(detail && { detail })
      });
      this.clearTurn();
      this.status.set(kind);
    }
    if (kind === 'complete') this.complete(frame);
  }

  private receiveHistory(frame: Record<string, unknown>): void {
    this.loadingHistory.set(false);
    const rows = frame['rows'];
    if (!Array.isArray(rows)) return this.historyError.set(true);
    if (frame['kind'] === 'sessions') {
      const page = rows.map((row: unknown) => {
        if (!record(row) || typeof row['id'] !== 'string' || typeof row['title'] !== 'string') throw new Error();
        return { id: row['id'], title: row['title'] };
      });
      this.sessions.update(previous => (frame['offset'] === 0 ? page : [...(previous ?? []), ...page]));
      this.moreSessions.set(page.length === 20);
      if (this.recovery) this.findRecovery(page);
      return;
    }
    if (this.selected() !== frame['id']) return;
    const page = rows.map((row: unknown) => {
      if (!record(row) || typeof row['role'] !== 'string' || typeof row['text'] !== 'string') throw new Error();
      const outcome = row['outcome'];
      const usage = readUsage(row['usage']);
      const reason = row['reason'];
      const thinking = row['thinking'];
      const tools = row['tools'];
      return {
        role: row['role'],
        text: row['text'],
        interrupted: row['interrupted'] === true,
        ...(usage && { usage }),
        ...(typeof reason === 'string' && failureReasons.has(reason) && { reason }),
        ...(Array.isArray(tools) && tools.every(replayTool) && { tools }),
        ...(Array.isArray(thinking) && thinking.every((item: unknown) => typeof item === 'string') && { thinking }),
        ...(outcome === 'complete' || outcome === 'cancelled' || outcome === 'failed' ? { outcome } : {})
      };
    });
    this.playback.update(previous => [...previous, ...page]);
    this.moreMessages.set(page.length === 20);
    if (this.recovery?.session === this.selected()) {
      if (this.moreMessages()) this.readSession(this.recovery.session, this.playback().length);
      else this.recovery = undefined;
    }
  }

  private findRecovery(page: readonly { id: string }[]): void {
    const session = this.recovery?.session;
    if (!session) return;
    if (page.some(row => row.id === session)) return this.readSession(session);
    if (this.moreSessions()) return this.listSessions(this.sessions()?.length ?? 0);
    this.recovery = undefined;
    this.recoveryMissing.set(true);
  }

  private toolEvent(frame: Record<string, unknown>): void {
    const id = frame['id'];
    if (typeof id !== 'string') return;
    const tools = this.replies().at(-1)?.tools ?? [];
    if (frame['kind'] === 'tool_use') {
      const name = frame['name'];
      const input = frame['input'];
      if (typeof name === 'string' && !tools.some(tool => tool.id === id))
        this.update({
          tools: [...tools, { id, name, status: 'toolRunning', ...(typeof input === 'string' && { input }) }]
        });
      return;
    }
    if (typeof frame['failed'] !== 'boolean') return;
    const status = frame['failed'] ? 'toolFailed' : 'toolDone';
    const summary = frame['summary'];
    this.update({
      tools: tools.map(tool =>
        tool.id === id && tool.status === 'toolRunning' ?
          { ...tool, status, ...(typeof summary === 'string' && { summary }) }
        : tool
      )
    });
  }

  private showQuestion(frame: Record<string, unknown>): void {
    const questions = frame['questions'];
    const questionId = frame['questionId'];
    if (typeof questionId !== 'string' || !Array.isArray(questions) || !questions.every(question)) {
      /* 形状异常的提问直接婉拒，不因一张坏卡拆掉整条连接；网关 60 秒超时是兜底。 */
      if (typeof questionId === 'string') this.send({ kind: 'answer', turnId: this.turnId, questionId, answers: null });
      return;
    }
    const file = frame['file'];
    if (file !== undefined) {
      if (!record(file) || typeof file['name'] !== 'string') return this.disconnect('failed');
      if (file['operation'] === 'check') {
        this.pending.set({
          id: frame['questionId'],
          questions: [],
          file: { name: file['name'], operation: 'check', content: '' }
        });
        return;
      }
      if (file['operation'] !== undefined || typeof file['content'] !== 'string') return this.disconnect('failed');
      this.pending.set({
        id: frame['questionId'],
        questions: [],
        file: { name: file['name'], content: file['content'] }
      });
      return;
    }
    this.pending.set({ id: frame['questionId'], questions });
  }

  private complete(frame: Record<string, unknown>): void {
    const usage = readUsage(frame['usage']);
    if (typeof frame['text'] !== 'string' || !usage) return this.disconnect('failed');
    const sessionId = frame['sessionId'];
    this.update({
      text: frame['text'],
      result: 'complete',
      usage,
      ...(typeof sessionId === 'string' && { sessionId })
    });
    this.clearTurn();
    this.status.set('connected');
  }

  private update(patch: Partial<Reply>): void {
    this.replies.update(rows => rows.map((row, i) => (i === rows.length - 1 ? { ...row, ...patch } : row)));
  }

  private clearTurn(): void {
    const tools = this.replies().at(-1)?.tools;
    if (tools?.some(tool => tool.status === 'toolRunning'))
      this.update({
        tools: tools.map(tool => (tool.status === 'toolRunning' ? { ...tool, status: 'toolInterrupted' } : tool))
      });
    this.liveSession = undefined;
    this.turnId = undefined;
    this.busy.set(false);
    this.pending.set(null);
  }
}

export const CODING_SESSION = new InjectionToken('CodingSession', {
  factory: () => new CodingSession(inject(GatewayConnections))
});
