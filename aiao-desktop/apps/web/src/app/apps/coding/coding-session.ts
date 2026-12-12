import { InjectionToken, computed, inject, signal } from '@angular/core';
import type { CladuePairingRecord, CladuePairingTarget } from '../../services/cladue-pairing';
import { GatewayConnections, type GatewayConnection, type GatewayLoss } from '../../services/gateway-connections';
import { isLoopbackGatewayOrigin, type RemoteTarget } from '../../services/remote-targets';
import type { GatewayProject } from './coding-folders';
import { markTranscript, readTranscriptOrder, type CodingToolCall, type CodingTranscript } from './coding-transcript';
import {
  readContextSnapshot,
  readTurnEnvironment,
  type CodingContextSnapshot,
  type CodingEnvironmentInfo
} from './coding-turn-info';
import {
  isWorktreeReviewKind,
  readWorktreeChanges,
  readWorktreeDiff,
  readWorktreeFile,
  readWorktreeFiles,
  type WorktreeChanges,
  type WorktreeDiff,
  type WorktreeFiles,
  type WorktreeReviewKind
} from './coding-worktree-review';

const syncFailures = ['dirty', 'diverged', 'workspace_changed', 'upstream_changed', 'busy', 'unavailable'] as const;
export type WorktreeSyncFailure = (typeof syncFailures)[number];

interface RepositoryIdentity {
  readonly origin: string;
  readonly branch: string;
  readonly baseCommit: string;
}

interface TurnInfo {
  readonly environment?: CodingEnvironmentInfo;
  readonly context?: CodingContextSnapshot;
  readonly usage?: { input: number; output: number };
}

export interface CodingReply extends CodingTranscript, TurnInfo {
  readonly canResume?: boolean;
  readonly sessionId?: string;
  readonly reason?: string;
  readonly detail?: string;
  readonly prompt: string;
  readonly result?: 'complete' | 'failed' | 'cancelled' | 'disconnected';
}

interface HistoryRow extends CodingTranscript, TurnInfo {
  readonly role: string;
  readonly interrupted: boolean;
  readonly outcome?: string;
  readonly reason?: string;
}

export interface SessionRow {
  readonly id: string;
  readonly title: string;
  readonly updatedAt?: number;
}

interface SearchResults {
  readonly rows: readonly SessionRow[];
  readonly more: boolean;
  readonly loading: boolean;
  readonly error: boolean;
}

export const CODING_PROMPT_LIMIT = 8192;

export function draftWithFileReference(draft: string, path: string): string | null {
  const separator = draft && !/\s$/u.test(draft) ? ' ' : '';
  const text = `${draft}${separator}@${path} `;
  return text.length <= CODING_PROMPT_LIMIT ? text : null;
}

const emptySearch: SearchResults = { rows: [], more: false, loading: false, error: false };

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
  readonly file?: {
    readonly name: string;
    readonly content: string;
    readonly operation?: 'check' | 'worktree';
    readonly previous?: string | null;
  };
}

const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

function readSessionRows(value: unknown): SessionRow[] | null {
  if (!Array.isArray(value)) return null;
  const rows: SessionRow[] = [];
  for (const item of value as unknown[]) {
    if (!record(item) || typeof item['id'] !== 'string' || typeof item['title'] !== 'string') return null;
    const { id, title, updatedAt } = item;
    const validDate = typeof updatedAt === 'number' && updatedAt > 0 && Number.isFinite(new Date(updatedAt).getTime());
    rows.push({ id, title, ...(validDate && { updatedAt }) });
  }
  return rows;
}

const repositoryIdentity = (value: unknown): value is RepositoryIdentity =>
  record(value) &&
  typeof value['origin'] === 'string' &&
  /^https:\/\/github\.com\/[a-z\d-]+\/[a-z\d_.-]+$/u.test(value['origin']) &&
  typeof value['branch'] === 'string' &&
  value['branch'].length > 0 &&
  typeof value['baseCommit'] === 'string' &&
  /^(?:[a-f\d]{40}|[a-f\d]{64})$/u.test(value['baseCommit']);

const replayTool = (v: unknown): v is CodingToolCall =>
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

const EFFORT_LEVELS = new Set(['low', 'medium', 'high', 'xhigh', 'max']);
const MODEL_ID = /^[A-Za-z\d][A-Za-z\d._:/-]{0,127}$/u;
const MODEL_CATALOG_STATES = ['idle', 'loading', 'ready', 'unavailable'] as const;

export interface CodingChoiceSettings {
  readonly models: readonly string[];
  readonly efforts: readonly string[];
  readonly model: string | null;
  readonly effort: string | null;
  readonly modelCatalog: (typeof MODEL_CATALOG_STATES)[number];
}

function codingChoices(value: unknown): CodingChoiceSettings | null {
  if (!record(value)) return null;
  const models = value['models'];
  const efforts = value['efforts'];
  if (
    !Array.isArray(models) ||
    models.length > 100 ||
    !models.every(model => typeof model === 'string' && MODEL_ID.test(model)) ||
    new Set(models).size !== models.length ||
    !Array.isArray(efforts) ||
    efforts.length > EFFORT_LEVELS.size ||
    !efforts.every(level => typeof level === 'string' && EFFORT_LEVELS.has(level)) ||
    new Set(efforts).size !== efforts.length
  )
    return null;
  const model = value['model'];
  const effort = value['effort'];
  if (model !== null && !(typeof model === 'string' && models.includes(model))) return null;
  if (effort !== null && !(typeof effort === 'string' && efforts.includes(effort))) return null;
  const modelCatalog = MODEL_CATALOG_STATES.find(status => status === value['modelCatalog']);
  return modelCatalog ? { models, efforts, model, effort, modelCatalog } : null;
}

function worktreePathOf(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 && value.length <= 4096 && !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(value) ?
      value
    : null;
}

function readUsage(value: unknown): CodingReply['usage'] {
  if (!record(value) || typeof value['input'] !== 'number' || typeof value['output'] !== 'number') return;
  return { input: value['input'], output: value['output'] };
}

type SwitchFailure = GatewayLoss | 'badPort' | 'targetDenied';

interface EnvironmentAttempt {
  connection?: GatewayConnection;
  readonly finish: (switched: boolean) => void;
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

interface SessionPage {
  readonly id: string | null;
  readonly title?: string;
}

const initialNavigation: { readonly pages: readonly SessionPage[]; readonly position: number } = {
  pages: [{ id: null }],
  position: 0
};

/** 记住配对的最小接口（ADESK-US-218）：配对成功时记住，配对被拒或用户断开时清除。 */
interface PairingStore {
  remember(record: CladuePairingRecord): Promise<unknown>;
  clear(target: CladuePairingTarget, code?: string): Promise<unknown>;
}

type TargetRegistry = { entries(): readonly RemoteTarget[] };
type OverlayResolvers = PromiseWithResolvers<Record<string, unknown>>;

/** 本页只在内存中保留对话视图；不持久化网关凭据、问题或模型输出。 */
export class CodingSession {
  private connection?: GatewayConnection;
  private environmentAttempt?: EnvironmentAttempt;
  private turnId?: string;
  private projectRequest?: { id: string; requestId: string; timeout: ReturnType<typeof setTimeout> };
  private recoveryProject: string | null = null;
  private readonly projectDrafts = new Map<string, ReadonlyMap<string | null, string>>();
  private liveSession?: string;
  private conversationTarget: string | null = null;
  private recovery?: { target: string; session: string };
  private readonly transcriptStart = signal(0);
  private readonly draftSession = signal<string | null>(null);
  private readonly sessionNavigation = signal(initialNavigation);
  private readonly drafts = signal<ReadonlyMap<string | null, string>>(new Map());
  private overlayAuthorized = false;
  private overlayRequest?: OverlayResolvers;
  private gatewayOrigin: string | null = null;
  private hostTicketRequest?: ReturnType<typeof Promise.withResolvers<{ token: string; expiresAt: number }>>;
  private worktreeSyncRequest?: {
    id: string;
    head: string;
    response: ReturnType<typeof Promise.withResolvers<true | WorktreeSyncFailure>>;
  };
  private readonly worktreeRequests = new Map<
    WorktreeReviewKind,
    { file?: { path: string; head: string }; id: string; response: ReturnType<typeof Promise.withResolvers<unknown>> }
  >();
  private renameRequest?: {
    id: string;
    requestId: string;
    response: ReturnType<typeof Promise.withResolvers<boolean>>;
  };
  private searchTerm = { value: '' };
  private searchTimer?: ReturnType<typeof setTimeout>;
  private searchRequest?: { id: string; term: { value: string }; timeout: ReturnType<typeof setTimeout> };
  private searchOffset = 0;
  private historyBefore?: 'latest' | number;
  private oldestMessage = 0;
  readonly canSearchSessions = signal(false);
  readonly searchResults = signal<SearchResults>(emptySearch);
  readonly canRenameSession = signal(false);
  readonly renaming = signal(false);
  readonly renamedTitles = signal<ReadonlyMap<string, string>>(new Map());
  readonly settings = signal<CodingChoiceSettings | null>(null);
  readonly canSubmitToModel = computed(() => {
    const settings = this.settings();
    return settings?.modelCatalog === undefined || settings.model !== null;
  });
  readonly worktreePath = signal<string | null>(null);
  readonly canReviewWorktree = signal(false);
  readonly canSyncWorktree = signal(false);
  readonly syncingWorktree = signal(false);
  readonly canBrowseWorktree = signal(false);
  readonly taskWorktree = signal(false);
  readonly projectSelection = signal(false);
  readonly projects = signal<readonly GatewayProject[]>([]);
  readonly projectId = signal<string | null>(null);
  readonly projectStatus = signal<'loading' | 'unavailable' | null>(null);
  readonly projectSwitching = signal(false);
  readonly canSubmitToProject = computed(
    () => !this.projectSelection() || (!!this.projectId() && !this.projectSwitching())
  );
  readonly canSyncOverlay = signal(false);
  readonly canInspect = signal(false);
  readonly repository = signal<RepositoryIdentity | null>(null);
  readonly repositoryStatus = signal<'idle' | 'loading' | 'missing' | 'unavailable'>('idle');
  readonly status = signal<Status>('disconnected');
  readonly environmentSwitch = signal<SwitchFailure | 'connecting' | null>(null);
  readonly recoveryMissing = signal(false);
  readonly targetId = signal<string | null>(null);
  readonly connectionId = signal<string | null>(null);
  readonly ready = signal(false);
  readonly canReconnect = signal(false);
  readonly draft = computed(() => this.drafts().get(this.draftSession()) ?? '');
  readonly localPort = signal('');
  readonly busy = signal(false);
  readonly continuation = signal<string | null>(null);
  readonly replies = signal<readonly CodingReply[]>([]);
  readonly visibleReplies = computed(() => this.replies().slice(this.transcriptStart()));
  readonly pending = signal<Pending | null>(null);

  readonly sessions = signal<readonly SessionRow[] | null>(null);
  readonly playback = signal<readonly HistoryRow[]>([]);
  readonly selected = signal<string | null>(null);
  readonly selectedTitle = signal<string | undefined>(undefined);
  readonly selectedCanResume = signal(true);
  readonly resumeTarget = computed(() => this.continuation() ?? (this.taskWorktree() ? this.worktreeResume() : null));
  readonly loadingHistory = signal(false);
  readonly recentHistoryStale = signal(true);
  readonly historyError = signal(false);
  readonly historyRetained = signal(false);
  readonly canReadLatestHistory = signal(false);
  readonly moreSessions = signal(false);
  readonly moreMessages = signal(false);
  readonly canSwitchSession = computed(
    () =>
      !this.busy() &&
      !this.syncingWorktree() &&
      !this.loadingHistory() &&
      !this.renaming() &&
      this.environmentSwitch() !== 'connecting' &&
      !this.projectSwitching()
  );

  readonly canNavigateBack = computed(
    () => this.ready() && this.canSwitchSession() && this.sessionNavigation().position > 0
  );
  readonly canNavigateForward = computed(() => {
    const { pages, position } = this.sessionNavigation();
    return this.ready() && this.canSwitchSession() && position + 1 < pages.length;
  });

  constructor(
    private readonly gateways: GatewayConnections = new GatewayConnections(),
    private pairing?: PairingStore
  ) {}

  /**
   * 接上配对记录器（ADESK-US-218）。会话是环境级单例（见 {@link CODING_SESSION} 工厂），
   * 工厂在 root 注入器执行、看不到组件层的 CladuePairing，由 cladue 或网络设置绑定到桌面本地库。
   */
  attachPairing(pairing: PairingStore): void {
    this.pairing = pairing;
  }

  canReuse(origin: string): boolean {
    return this.gateways.isPaired(origin);
  }

  /** 当前配对网关的精确来源；未连接时是 null。 */
  gatewayUrl(): string | null {
    return this.gatewayOrigin;
  }

  /** 向当前配对网关换发一张只接受指定来源工作台的一次性宿主票据。 */
  hostTicket(origin: string): Promise<{ token: string; expiresAt: number }> {
    if (!this.ready() || !this.canSubmitToProject() || !this.gatewayOrigin)
      return Promise.reject(new Error('Gateway unavailable'));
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
    if (!this.ready() || !this.canSubmitToProject() || !this.canInspect() || this.repositoryStatus() === 'loading')
      return;
    this.repository.set(null);
    this.repositoryStatus.set('loading');
    this.send({ kind: 'repository' });
  }

  async worktreeChanges(): Promise<WorktreeChanges> {
    return readWorktreeChanges(await this.requestWorktree('worktree_changes'));
  }

  async worktreeDiff(path: string, head: string): Promise<WorktreeDiff> {
    return readWorktreeDiff(await this.requestWorktree('worktree_change', { path, head }));
  }

  async syncWorktree(repository: RepositoryIdentity, head: string): Promise<true | WorktreeSyncFailure> {
    if (this.repository() !== repository) return 'workspace_changed';
    if (!this.ready() || !this.canSyncWorktree() || !this.canSwitchSession()) return 'busy';
    const request = { id: crypto.randomUUID(), head, response: Promise.withResolvers<true | WorktreeSyncFailure>() };
    this.worktreeSyncRequest = request;
    this.syncingWorktree.set(true);
    const timeout = setTimeout(() => request.response.resolve('unavailable'), 50_000);
    try {
      this.send({ kind: 'worktree_sync', requestId: request.id, ...repository, head });
      const result = await request.response.promise;
      if (result === true && this.repository() === repository) this.repository.set({ ...repository, baseCommit: head });
      return result;
    } finally {
      clearTimeout(timeout);
      if (this.worktreeSyncRequest === request) {
        this.worktreeSyncRequest = undefined;
        this.syncingWorktree.set(false);
      }
    }
  }

  async worktreeFiles(): Promise<WorktreeFiles> {
    return readWorktreeFiles(await this.requestWorktree('worktree_files'));
  }

  async worktreeFile(path: string, head: string): Promise<string> {
    return readWorktreeFile(await this.requestWorktree('worktree_file', { path, head }));
  }

  listSessions(offset = 0): void {
    if (!this.ready() || !this.canSubmitToProject() || this.loadingHistory() || this.renaming()) return;
    if (offset === 0) this.recentHistoryStale.set(false);
    this.loadingHistory.set(true);
    this.historyError.set(false);
    this.send({ kind: 'sessions', offset });
  }

  searchSessions(text: string): void {
    const value = text.trim().normalize('NFC').toLowerCase().slice(0, 240);
    if (value === this.searchTerm.value) return;
    this.searchTerm = { value };
    this.searchOffset = 0;
    clearTimeout(this.searchTimer);
    this.searchTimer = undefined;
    const loading = !!value && this.ready() && this.canSubmitToProject() && this.canSearchSessions();
    this.searchResults.set({ ...emptySearch, loading });
    if (!loading) return;
    this.searchTimer = setTimeout(() => {
      this.searchTimer = undefined;
      this.requestSearch();
    }, 180);
  }

  loadMoreSearchResults(): void {
    const results = this.searchResults();
    if (results.loading || (!results.more && !results.error)) return;
    this.requestSearch();
  }

  readSession(id: string, offset = 0): void {
    if (!this.ready() || !this.canSubmitToProject() || this.loadingHistory() || this.renaming()) return;
    if (offset === 0) {
      this.oldestMessage = 0;
      this.selectedCanResume.set(true);
      this.moreMessages.set(false);
      this.draftSession.set(id);
      this.playback.set([]);
      this.selectedTitle.set(
        this.searchResults().rows.find(row => row.id === id)?.title ??
          this.sessions()?.find(row => row.id === id)?.title
      );
    }
    this.selected.set(id);
    this.loadingHistory.set(true);
    this.historyError.set(false);
    const before = offset === 0 && this.canReadLatestHistory() ? 'latest' : undefined;
    this.historyBefore = before;
    this.send({ kind: 'messages', id, ...(before ? { before } : { offset }) });
  }

  loadMoreMessages(id: string): boolean {
    if (!this.ready() || this.selected() !== id || this.loadingHistory() || this.renaming() || !this.moreMessages())
      return false;
    if (!this.canReadLatestHistory()) {
      this.readSession(id, this.playback().length);
      return true;
    }
    const before = this.oldestMessage;
    this.historyBefore = before;
    this.loadingHistory.set(true);
    this.historyError.set(false);
    this.send({ kind: 'messages', id, before });
    return true;
  }

  async renameSession(id: string, text: string): Promise<boolean> {
    const title = text.trim();
    if (!this.ready() || !this.canRenameSession() || this.busy() || this.loadingHistory() || this.renameRequest)
      return false;
    if (!title || title.length > 120 || /[\p{Cc}\p{Zl}\p{Zp}]/u.test(title)) return false;
    const request = { id, requestId: crypto.randomUUID(), response: Promise.withResolvers<boolean>() };
    this.renameRequest = request;
    this.renaming.set(true);
    const timeout = setTimeout(() => request.response.resolve(false), 12_000);
    try {
      this.send({ kind: 'session_rename', id, requestId: request.requestId, title });
      return await request.response.promise;
    } finally {
      clearTimeout(timeout);
      if (this.renameRequest === request) {
        this.renameRequest = undefined;
        this.renaming.set(false);
      }
    }
  }

  refreshProjects(): void {
    if (!this.ready() || !this.projectSelection() || this.projectStatus() === 'loading') return;
    this.projectStatus.set('loading');
    this.send({ kind: 'projects' });
  }

  selectProject(id: string): boolean {
    if (!this.ready() || !this.projectSelection() || !this.canSwitchSession() || id === this.projectId()) return false;
    if (!this.projects().some(project => project.id === id)) return false;
    const requestId = crypto.randomUUID();
    /* 网关打开项目要建任务工作树（大仓库检出可能较久），超时按网关报错处理：解锁界面并提示项目不可用。 */
    const timeout = setTimeout(() => this.receiveProjectSelection({ requestId, error: 'timeout' }), 50_000);
    this.projectRequest = { id, requestId, timeout };
    this.projectSwitching.set(true);
    this.projectStatus.set(null);
    this.send({ kind: 'project_select', id, requestId });
    return true;
  }

  openSession(id: string): void {
    if (!this.ready() || !this.canSwitchSession()) return;
    this.visitSession(id);
  }

  newSession(): boolean {
    if (!this.canSwitchSession()) return false;
    this.visitSession(null);
    return true;
  }

  refreshModels(): void {
    const catalog = this.settings()?.modelCatalog;
    if (!this.ready() || !this.canSubmitToProject() || !catalog || catalog === 'loading') return;
    this.send({ kind: 'settings', refreshModels: true });
  }

  /** 选择下一个回合使用的模型；null 表示网关默认。只发白名单内网关接受的值。 */
  selectModel(model: string | null): void {
    const choices = this.settings();
    if (!this.ready() || !this.canSubmitToProject() || !choices) return;
    if (model !== null && !choices.models.includes(model)) return;
    if (model === choices.model) return;
    this.send({ kind: 'settings', model });
  }

  /** 选择下一个回合的思考强度；null 表示网关默认。 */
  selectEffort(effort: string | null): void {
    const choices = this.settings();
    if (!this.ready() || !this.canSubmitToProject() || !choices) return;
    if (effort !== null && !choices.efforts.includes(effort)) return;
    if (effort === choices.effort) return;
    this.send({ kind: 'settings', effort });
  }

  navigateSession(direction: -1 | 1): boolean {
    if (!this.ready() || !this.canSwitchSession()) return false;
    const { pages, position } = this.sessionNavigation();
    const destination = pages[position + direction];
    if (!destination) return false;
    const updated = pages.map((page, index) => (index === position ? this.currentSessionPage() : page));
    this.sessionNavigation.set({ pages: updated, position: position + direction });
    this.showSession(destination.id);
    if (this.selected() === destination.id && !this.selectedTitle()) this.selectedTitle.set(destination.title);
    return true;
  }

  async connect(port: string, code: string): Promise<void> {
    this.disconnect();
    if (!/^[1-9]\d{0,4}$/u.test(port) || Number(port) > 65535) {
      this.selectTarget(null);
      this.status.set('badPort');
      return;
    }
    this.localPort.set(port);
    const origin = `http://127.0.0.1:${port}`;
    this.selectTarget(null, origin);
    return this.pair(origin, code, { port, code });
  }

  async connectTarget(registry: TargetRegistry, id: string, code: string): Promise<void> {
    const target = registry.entries().find(entry => entry.id === id);
    return this.connectRegistration(id, target, code);
  }

  /** 已登记的网关必须仍有编码授权，且登记 ID 和来源都未变。 */
  async connectRememberedPairing(registry: TargetRegistry, record: CladuePairingRecord): Promise<void> {
    if ('port' in record) return this.connect(record.port, record.code);
    const target = registry.entries().find(entry => entry.id === record.targetId && entry.address === record.origin);
    if (target?.capabilities.includes('coding') && isLoopbackGatewayOrigin(record.origin))
      return this.connectRegistration(record.targetId, target, record.code);
    await this.pairing?.clear(record, record.code);
  }

  async switchEnvironment(registry: TargetRegistry, id: string | null, port: string, code: string): Promise<boolean> {
    if (!this.ready() || !this.canSwitchSession()) return false;
    const target = id ? registry.entries().find(entry => entry.id === id) : undefined;
    if (id && !target?.capabilities.includes('coding')) {
      this.environmentSwitch.set('targetDenied');
      return false;
    }
    if (!target && (!/^[1-9]\d{0,4}$/u.test(port) || Number(port) > 65535)) {
      this.environmentSwitch.set('badPort');
      return false;
    }
    const origin = target?.address ?? `http://127.0.0.1:${port}`;
    if (origin === this.gatewayOrigin) {
      this.environmentSwitch.set(null);
      return true;
    }
    const result = Promise.withResolvers<boolean>();
    const attempt: EnvironmentAttempt = { finish: result.resolve };
    this.environmentAttempt = attempt;
    this.environmentSwitch.set('connecting');
    let unverified = target ? this.pendingRegistration(target, code) : { port, code };
    const fail = (reason: SwitchFailure) => {
      if (this.environmentAttempt === attempt) this.finishEnvironmentAttempt(reason);
    };
    attempt.connection = this.gateways.join(
      origin,
      code,
      'coding',
      {
        receive: frame => {
          if (this.environmentAttempt === attempt) {
            if (frame.kind !== 'ready') return;
            if (frame['codingDisabled'] === true) return fail('targetDenied');
            if (unverified) void this.pairing?.remember(unverified);
            unverified = undefined;
            this.environmentAttempt = undefined;
            this.disconnect();
            if (!target) this.localPort.set(port);
            this.selectTarget(id, target ? `${id}:${origin}` : origin);
            this.overlayAuthorized = target?.capabilities.includes('overlay') === true;
            this.gatewayOrigin = origin;
            this.connection = attempt.connection;
            this.receive(frame);
            attempt.finish(true);
            return;
          }
          if (attempt.connection && this.connection === attempt.connection) this.receive(frame);
        },
        lost: reason => {
          if (unverified && reason === 'rejected') void this.pairing?.clear(unverified, unverified.code);
          if (this.environmentAttempt === attempt) fail(reason);
          else if (attempt.connection && this.connection === attempt.connection) this.lost(reason);
        }
      },
      unverified === undefined
    );
    if (!attempt.connection) fail(code ? 'unreachable' : 'rejected');
    return result.promise;
  }

  cancelEnvironmentSwitch(): void {
    this.finishEnvironmentAttempt(null);
  }

  reconnect(): void {
    if (!this.canReconnect() || this.status() === 'connecting') return;
    this.status.set('connecting');
    if (!this.connection?.reconnect() && this.status() === 'connecting') this.status.set('unreachable');
  }

  /** 显式断开忘记当前本机网关；退出窗口和会话中断走 disconnect，保留记录。 */
  disconnectAndForget(): void {
    const origin = this.gatewayOrigin;
    const targetId = this.targetId();
    if (origin && isLoopbackGatewayOrigin(origin))
      void this.pairing?.clear(targetId ? { targetId, origin } : { port: this.localPort() });
    this.disconnect();
  }

  disconnect(status: Status = 'disconnected'): void {
    this.cancelEnvironmentSwitch();
    this.connection?.close();
    this.connection = undefined;
    this.canReconnect.set(false);
    this.gatewayOrigin = null;
    this.recoveryProject = null;
    this.projectDrafts.clear();
    this.overlayAuthorized = false;
    this.resetConnectionView(status);
  }

  setDraft(text: string): void {
    const id = this.draftSession();
    if (text === this.draft()) return;
    this.drafts.update(previous => {
      const drafts = new Map(previous);
      if (text) drafts.set(id, text);
      else drafts.delete(id);
      return drafts;
    });
  }

  submit(text: string): void {
    if (
      !this.ready() ||
      !this.canSubmitToModel() ||
      this.busy() ||
      this.syncingWorktree() ||
      this.renaming() ||
      !text.trim() ||
      text.length > CODING_PROMPT_LIMIT
    )
      return;
    if (this.environmentSwitch() === 'connecting' || !this.canSubmitToProject()) return;
    if (this.selected() && (this.loadingHistory() || !this.selectedCanResume())) return;
    const resume = this.resumeTarget();
    if (
      !this.connection?.send(this.projectFrame(resume ? { kind: 'prompt', text, resume } : { kind: 'prompt', text }))
    ) {
      this.disconnect();
      return;
    }
    this.replies.update(rows => [...rows, { prompt: text, text: '' }]);
    this.busy.set(true);
    this.status.set('running');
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

  private finishEnvironmentAttempt(reason: SwitchFailure | null): void {
    const attempt = this.environmentAttempt;
    this.environmentAttempt = undefined;
    attempt?.connection?.close();
    attempt?.finish(false);
    this.environmentSwitch.set(reason);
  }

  private currentSessionPage(): SessionPage {
    return { id: this.draftSession(), title: this.selectedTitle() };
  }

  private visitSession(id: string | null): void {
    const current = this.currentSessionPage();
    if (this.ready() && current.id !== id) {
      const { pages, position } = this.sessionNavigation();
      this.sessionNavigation.set({ pages: [...pages.slice(0, position), current, { id }], position: position + 1 });
    }
    this.showSession(id);
  }

  private showSession(id: string | null): void {
    this.recovery = undefined;
    this.recoveryMissing.set(false);
    this.transcriptStart.set(this.replies().length);
    this.continuation.set(null);
    if (id !== null) return this.readSession(id);
    this.selected.set(null);
    this.selectedTitle.set(undefined);
    this.selectedCanResume.set(true);
    this.playback.set([]);
    this.historyError.set(false);
    this.moreMessages.set(false);
    this.draftSession.set(null);
  }

  private worktreeResume(): string | null {
    const previous = this.visibleReplies().findLast(
      reply => reply.sessionId && (reply.canResume ?? reply.result === 'complete')
    );
    return this.selected() ?? previous?.sessionId ?? null;
  }

  private resetConnectionView(status: Status): void {
    this.recentHistoryStale.set(true);
    this.searchSessions('');
    clearTimeout(this.searchRequest?.timeout);
    this.searchRequest = undefined;
    this.canSearchSessions.set(false);
    this.settings.set(null);
    this.worktreePath.set(null);
    this.renameRequest?.response.resolve(false);
    this.renameRequest = undefined;
    this.renaming.set(false);
    this.canRenameSession.set(false);
    this.renamedTitles.set(new Map());
    for (const { response } of this.worktreeRequests.values()) response.reject(new Error('Working tree disconnected'));
    this.worktreeRequests.clear();
    this.worktreeSyncRequest?.response.resolve('unavailable');
    this.worktreeSyncRequest = undefined;
    this.canSyncWorktree.set(false);
    this.syncingWorktree.set(false);
    this.canReviewWorktree.set(false);
    this.canBrowseWorktree.set(false);
    this.overlayRequest?.reject(new Error('Overlay disconnected'));
    this.overlayRequest = undefined;
    this.hostTicketRequest?.reject(new Error('Gateway disconnected'));
    this.hostTicketRequest = undefined;
    this.canSyncOverlay.set(false);
    this.canInspect.set(false);
    this.taskWorktree.set(false);
    this.projectSelection.set(false);
    this.projects.set([]);
    this.projectId.set(null);
    this.projectStatus.set(null);
    clearTimeout(this.projectRequest?.timeout);
    this.projectRequest = undefined;
    this.projectSwitching.set(false);
    this.repository.set(null);
    this.repositoryStatus.set('idle');
    this.connectionId.set(null);
    this.sessionNavigation.set(initialNavigation);
    if (this.busy()) this.update({ result: 'disconnected' });
    this.clearTurn();
    this.continuation.set(null);
    this.sessions.set(null);
    this.historyRetained.set(false);
    this.canReadLatestHistory.set(false);
    this.historyBefore = undefined;
    this.selected.set(null);
    this.selectedTitle.set(undefined);
    this.selectedCanResume.set(true);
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

  private selectTarget(id: string | null, conversationTarget = id): void {
    if (conversationTarget !== this.conversationTarget) {
      this.conversationTarget = conversationTarget;
      this.replies.set([]);
      this.transcriptStart.set(0);
      this.draftSession.set(null);
      this.drafts.set(new Map());
      this.recovery = undefined;
    }
    this.targetId.set(id);
  }

  private async connectRegistration(id: string, target: RemoteTarget | undefined, code: string): Promise<void> {
    this.disconnect();
    this.selectTarget(id, target ? `${id}:${target.address}` : id);
    if (!target?.capabilities.includes('coding')) {
      this.status.set('targetDenied');
      return;
    }
    this.overlayAuthorized = target.capabilities.includes('overlay');
    return this.pair(target.address, code, this.pendingRegistration(target, code));
  }

  private pendingRegistration(target: RemoteTarget, code: string): CladuePairingRecord | undefined {
    if (!code || !isLoopbackGatewayOrigin(target.address) || this.gateways.isPaired(target.address)) return;
    return { targetId: target.id, origin: target.address, code };
  }

  private async pair(origin: string, code: string, pending?: CladuePairingRecord): Promise<void> {
    this.status.set('connecting');
    this.gatewayOrigin = origin;
    /* 待记码的连接不复用既有 transport，否则重放的 ready 帧不能作为本次配对码的验证结果。 */
    let unverified = pending;
    const connection = this.gateways.join(
      origin,
      code,
      'coding',
      {
        receive: frame => {
          if (unverified && frame.kind === 'ready') {
            const record = unverified;
            unverified = undefined;
            if (frame['codingDisabled'] !== true) void this.pairing?.remember(record);
          }
          this.receive(frame);
        },
        lost: reason => {
          if (unverified && reason === 'rejected') void this.pairing?.clear(unverified, unverified.code);
          this.lost(reason);
        }
      },
      pending === undefined
    );
    if (!connection) return this.disconnect(code ? 'unreachable' : 'rejected');
    this.connection = connection;
    await connection.opened;
  }

  private lost(reason: GatewayLoss): void {
    this.cancelEnvironmentSwitch();
    const recoverable = reason === 'disconnected' || (this.canReconnect() && reason === 'unreachable');
    const session =
      this.liveSession ?? this.selected() ?? this.visibleReplies().findLast(row => row.sessionId)?.sessionId;
    if ((recoverable || this.targetId()) && this.conversationTarget && session)
      this.recovery = { target: this.conversationTarget, session };
    if (recoverable && this.connection) {
      const project = this.projectId();
      if (project) this.projectDrafts.set(project, this.drafts());
      this.recoveryProject = project ?? this.recoveryProject;
      this.canReconnect.set(true);
      this.resetConnectionView('disconnected');
      return;
    }
    this.disconnect(this.ready() && reason === 'rejected' ? 'disconnected' : reason);
  }

  private async requestOverlay(frame: object): Promise<Record<string, unknown>> {
    const repository = this.repository();
    if (!this.canSubmitToProject() || !this.canSyncOverlay() || !repository || this.overlayRequest)
      throw new Error('Overlay unavailable');
    const request = Promise.withResolvers<Record<string, unknown>>();
    this.overlayRequest = request;
    const timeout = setTimeout(() => this.expireOverlay(request), 30_000);
    try {
      this.send(frame);
      return await request.promise;
    } finally {
      clearTimeout(timeout);
      if (this.overlayRequest === request) this.overlayRequest = undefined;
    }
  }

  /**
   * 回显请求超时只让这一次请求失败，不拆整条连接（进行中的回合不受后台回显卡顿牵连）。
   * 回显应答不带请求号：超时后的那一条迟到应答由占位吸收，新请求在它到达（或断线、换项目）前一律拒绝，免得错配。
   */
  private expireOverlay(request: OverlayResolvers): void {
    const late: OverlayResolvers = Promise.withResolvers();
    this.overlayRequest = late;
    void late.promise
      .catch(() => undefined)
      .finally(() => {
        if (this.overlayRequest === late) this.overlayRequest = undefined;
      });
    request.reject(new Error('Overlay timeout'));
  }

  private async requestWorktree(kind: WorktreeReviewKind, file?: { path: string; head: string }): Promise<unknown> {
    const browsing = kind === 'worktree_file' || kind === 'worktree_files';
    const available = browsing ? this.canBrowseWorktree() : this.canReviewWorktree();
    if (!available || !this.canSubmitToProject()) throw new Error('Working tree unavailable');
    const pending = this.worktreeRequests.get(kind);
    if (pending && browsing && pending.file?.path === file?.path && pending.file?.head === file?.head)
      return pending.response.promise;
    if (pending) throw new Error('Working tree unavailable');
    const request = { file, id: crypto.randomUUID(), response: Promise.withResolvers<unknown>() };
    this.worktreeRequests.set(kind, request);
    const timeout = setTimeout(() => request.response.reject(new Error('Working tree request timed out')), 10_000);
    try {
      this.send({ kind, requestId: request.id, ...file });
      return await request.response.promise;
    } finally {
      clearTimeout(timeout);
      if (this.worktreeRequests.get(kind) === request) this.worktreeRequests.delete(kind);
    }
  }

  private receiveRename(frame: Record<string, unknown>): void {
    const request = this.renameRequest;
    if (!request || frame['id'] !== request.id || frame['requestId'] !== request.requestId) return;
    const title = frame['title'];
    if (frame['error'] || typeof title !== 'string' || !title || title.length > 120) {
      request.response.resolve(false);
      return;
    }
    this.renamedTitles.update(previous => new Map(previous).set(request.id, title));
    this.sessions.update(previous => previous?.map(row => (row.id === request.id ? { ...row, title } : row)) ?? null);
    if (this.selected() === request.id) this.selectedTitle.set(title);
    this.searchResults.update(previous => ({
      ...previous,
      rows: previous.rows.map(row => (row.id === request.id ? { ...row, title } : row))
    }));
    request.response.resolve(true);
  }

  private requestSearch(): void {
    if (
      !this.ready() ||
      !this.canSubmitToProject() ||
      !this.canSearchSessions() ||
      !this.searchTerm.value ||
      this.searchRequest
    )
      return;
    const id = crypto.randomUUID();
    const timeout = setTimeout(() => this.receiveSearch({ requestId: id, error: 'timeout' }), 12_000);
    this.searchRequest = { id, term: this.searchTerm, timeout };
    this.searchResults.update(previous => ({ ...previous, loading: true, error: false }));
    this.send({ kind: 'session_search', requestId: id, query: this.searchTerm.value, offset: this.searchOffset });
  }

  private receiveSearch(frame: Record<string, unknown>): void {
    const request = this.searchRequest;
    if (!request || frame['requestId'] !== request.id) return;
    clearTimeout(request.timeout);
    this.searchRequest = undefined;
    if (request.term !== this.searchTerm) {
      if (!this.searchTimer && this.searchResults().loading) this.requestSearch();
      return;
    }
    const rows = readSessionRows(frame['rows']);
    if (frame['error'] || typeof frame['more'] !== 'boolean' || !rows || rows.length > 20) {
      this.searchResults.update(previous => ({ ...previous, loading: false, error: true }));
      return;
    }
    const merged = new Map(this.searchResults().rows.map(row => [row.id, row]));
    for (const row of rows) merged.set(row.id, row);
    this.searchOffset += rows.length;
    this.searchResults.set({
      rows: [...merged.values()],
      more: frame['more'] && rows.length > 0,
      loading: false,
      error: false
    });
  }

  private receiveWorktreeSync(frame: Record<string, unknown>): void {
    const request = this.worktreeSyncRequest;
    if (!request || request.id !== frame['requestId']) return;
    const data = frame['data'];
    if (record(data) && data['head'] === request.head) {
      request.response.resolve(true);
      return;
    }
    request.response.resolve(syncFailures.find(reason => reason === frame['error']) ?? 'unavailable');
  }

  private receiveWorktree(kind: WorktreeReviewKind, frame: Record<string, unknown>): void {
    const request = this.worktreeRequests.get(kind);
    if (!request || request.id !== frame['requestId']) return;
    if (frame['error']) request.response.reject(new Error('Working tree unavailable'));
    else request.response.resolve(frame['data']);
  }

  private projectFrame(frame: object): object {
    const project = this.projectId();
    return project ? { ...frame, project } : frame;
  }

  private send(frame: object): void {
    if (!this.connection?.send(this.projectFrame(frame))) this.disconnect();
  }

  private applyWorktreeCapabilities(frame: Record<string, unknown>): void {
    this.canSyncOverlay.set(this.overlayAuthorized && frame['overlaySync'] === true);
    this.taskWorktree.set(frame['taskWorktree'] === true);
    this.canReviewWorktree.set(this.taskWorktree() && frame['worktreeReview'] === true);
    this.canSyncWorktree.set(this.taskWorktree() && frame['worktreeSync'] === true);
    this.canBrowseWorktree.set(this.taskWorktree() && frame['worktreeFiles'] === true);
    this.canInspect.set((this.overlayAuthorized || this.taskWorktree()) && frame['repositoryInspection'] === true);
  }

  private receiveProjects(frame: Record<string, unknown>): void {
    if (!this.projectSelection() || this.projectStatus() !== 'loading') return;
    const rows = frame['rows'];
    const valid = (row: unknown): row is GatewayProject =>
      record(row) &&
      typeof row['id'] === 'string' &&
      /^[a-f\d]{64}$/u.test(row['id']) &&
      typeof row['name'] === 'string';
    if (!Array.isArray(rows) || !rows.every(valid)) {
      this.projectStatus.set('unavailable');
      return;
    }
    this.projects.set(rows);
    this.projectStatus.set(null);
    if (this.recoveryProject && rows.some(row => row.id === this.recoveryProject))
      this.selectProject(this.recoveryProject);
    else if (this.recoveryProject) {
      this.recoveryProject = null;
      this.recovery = undefined;
      this.recoveryMissing.set(true);
    }
  }

  private receiveProjectSelection(frame: Record<string, unknown>): void {
    const request = this.projectRequest;
    if (!request || request.requestId !== frame['requestId']) return;
    clearTimeout(request.timeout);
    this.projectRequest = undefined;
    this.projectSwitching.set(false);
    if (request.id !== frame['id']) {
      this.projectStatus.set('unavailable');
      return;
    }
    const previous = this.projectId();
    if (previous) this.projectDrafts.set(previous, this.drafts());
    const recovering = this.recoveryProject === request.id ? this.recovery : undefined;
    this.recoveryProject = null;
    this.projectId.set(request.id);
    this.showSession(null);
    this.recovery = recovering;
    this.sessionNavigation.set(initialNavigation);
    this.drafts.set(this.projectDrafts.get(request.id) ?? new Map());
    if (!recovering) {
      this.replies.set([]);
      this.transcriptStart.set(0);
    }
    for (const { response } of this.worktreeRequests.values()) response.reject(new Error('Working tree changed'));
    this.worktreeRequests.clear();
    this.overlayRequest?.reject(new Error('Working tree changed'));
    this.overlayRequest = undefined;
    this.hostTicketRequest?.reject(new Error('Working tree changed'));
    this.hostTicketRequest = undefined;
    clearTimeout(this.searchRequest?.timeout);
    this.searchRequest = undefined;
    this.sessions.set(null);
    this.searchSessions('');
    this.renamedTitles.set(new Map());
    this.repository.set(null);
    this.repositoryStatus.set('idle');
    this.settings.set(codingChoices(frame['settings']));
    this.applyWorktreeCapabilities(frame);
    this.connectionId.set(crypto.randomUUID());
    this.listSessions();
    if (this.settings()?.modelCatalog === 'idle') this.refreshModels();
  }

  private receive(frame: unknown): void {
    if (!record(frame)) return this.disconnect('failed');
    const kind = frame['kind'];
    if (kind === 'projects') return this.receiveProjects(frame);
    if (kind === 'project_selected') return this.receiveProjectSelection(frame);
    if (kind === 'session_renamed') return this.receiveRename(frame);
    if (kind === 'session_search_results') return this.receiveSearch(frame);
    if (kind === 'worktree_sync') return this.receiveWorktreeSync(frame);
    if (isWorktreeReviewKind(kind)) return this.receiveWorktree(kind, frame);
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
      this.settings.set(codingChoices(frame['settings']));
      this.worktreePath.set(worktreePathOf(frame['worktreePath']));
      this.canRenameSession.set(frame['sessionRename'] === true);
      this.canSearchSessions.set(frame['sessionSearch'] === true);
      this.projectSelection.set(frame['projectSelection'] === true);
      this.applyWorktreeCapabilities(frame);
      if (!this.connectionId()) this.connectionId.set(crypto.randomUUID());
      this.historyRetained.set(frame['historyRetained'] === true);
      this.canReadLatestHistory.set(frame['sessionHistoryTail'] === true);
      const recovering = this.recovery?.target === this.conversationTarget;
      if (!this.ready() && !recovering) this.draftSession.set(null);
      this.canReconnect.set(false);
      this.ready.set(true);
      this.status.set('connected');
      if (this.projectSelection()) this.refreshProjects();
      else if (recovering) this.listSessions();
      if (this.settings()?.modelCatalog === 'idle') this.refreshModels();
      return;
    }
    if (kind === 'settings_changed') {
      const choices = codingChoices(frame);
      if (choices) this.settings.set(choices);
      return;
    }
    if (kind === 'sessions' || kind === 'messages' || kind === 'history_error') return this.receiveHistory(frame);
    if (kind === 'error') {
      const reason = typeof frame['reason'] === 'string' ? frame['reason'] : undefined;
      if (reason === 'coding_disabled') return this.disconnect('targetDenied');
      /* 回合级错误不拆除连接：取消/完成竞态与过期回答直接忽略，其余把当前回合标失败。 */
      if (
        reason === 'unknown_turn' ||
        reason === 'unknown_question' ||
        reason === 'invalid_answers' ||
        (reason === 'turn_active' && this.turnId !== undefined)
      )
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
      this.continuation.set(null);
      if (this.draft() === this.replies().at(-1)?.prompt) this.setDraft('');
      this.liveSession = typeof frame['sessionId'] === 'string' ? frame['sessionId'] : undefined;
      if (this.liveSession && !this.selected()) this.draftSession.set(this.liveSession);
      return;
    }
    if (frame['turnId'] !== this.turnId) return;
    if (kind === 'environment') {
      const environment = readTurnEnvironment(frame['environment']);
      if (environment) this.update({ environment });
      return;
    }
    if (kind === 'question') return this.showQuestion(frame);
    if (kind === 'question_closed') {
      if (this.pending()?.id === frame['questionId']) this.pending.set(null);
      return;
    }
    if (kind === 'tool_use' || kind === 'tool_result') return this.toolEvent(frame);
    const reply = this.replies().at(-1);
    if (reply && kind === 'thinking' && typeof frame['text'] === 'string' && typeof frame['start'] === 'boolean') {
      const blocks = reply.thinking ?? [];
      const text = frame['text'];
      if (frame['start'])
        this.update({
          thinking: [...blocks, text],
          order: markTranscript(reply, { kind: 'thinking', index: blocks.length })
        });
      else if (blocks.length) this.update({ thinking: [...blocks.slice(0, -1), blocks.at(-1) + text] });
      return;
    }
    if (reply && kind === 'text' && typeof frame['text'] === 'string')
      this.update({
        text: reply.text + frame['text'],
        ...(frame['start'] === true && reply.text && { order: markTranscript(reply, { kind: 'text' }) })
      });
    if (kind === 'failed' || kind === 'cancelled') {
      const reason = frame['reason'];
      const sessionId = typeof frame['sessionId'] === 'string' ? frame['sessionId'] : undefined;
      const detail = typeof frame['detail'] === 'string' && frame['detail'] ? frame['detail'] : undefined;
      this.update({
        result: kind,
        reason: kind === 'failed' && typeof reason === 'string' && failureReasons.has(reason) ? reason : undefined,
        usage: readUsage(frame['usage']),
        ...(sessionId && { sessionId }),
        ...(typeof frame['canResume'] === 'boolean' && { canResume: frame['canResume'] }),
        ...(detail && { detail })
      });
      this.clearTurn();
      this.status.set(kind);
    }
    if (kind === 'complete') this.complete(frame);
  }

  private receiveHistory(frame: Record<string, unknown>): void {
    const before = this.historyBefore;
    if (frame['kind'] === 'messages' && (this.selected() !== frame['id'] || frame['before'] !== before)) return;
    if (frame['kind'] === 'sessions' && before !== undefined) return;
    this.historyBefore = undefined;
    this.loadingHistory.set(false);
    const rows = frame['rows'];
    if (!Array.isArray(rows)) return this.historyError.set(true);
    if (frame['kind'] === 'sessions') {
      const page = readSessionRows(rows);
      if (!page) return this.historyError.set(true);
      this.sessions.update(previous => (frame['offset'] === 0 ? page : [...(previous ?? []), ...page]));
      this.moreSessions.set(page.length === 20);
      if (this.recovery) this.findRecovery(page);
      return;
    }
    const page = rows.map((row: unknown) => {
      if (!record(row) || typeof row['role'] !== 'string' || typeof row['text'] !== 'string') throw new Error();
      const outcome = row['outcome'];
      const usage = readUsage(row['usage']);
      const reason = row['reason'];
      const thinking = row['thinking'];
      const tools = row['tools'];
      const environment = readTurnEnvironment(row['environment']);
      const context = readContextSnapshot(row['context']);
      const transcript = {
        role: row['role'],
        text: row['text'],
        interrupted: row['interrupted'] === true,
        ...(usage && { usage }),
        ...(environment && { environment }),
        ...(context && { context }),
        ...(typeof reason === 'string' && failureReasons.has(reason) && { reason }),
        ...(Array.isArray(tools) && tools.every(replayTool) && { tools }),
        ...(Array.isArray(thinking) && thinking.every((item: unknown) => typeof item === 'string') && { thinking }),
        ...(outcome === 'complete' || outcome === 'cancelled' || outcome === 'failed' ? { outcome } : {})
      };
      const order = readTranscriptOrder(row['order'], transcript);
      return { ...transcript, ...(order && { order }) };
    });
    if (before !== undefined) {
      const start = frame['offset'];
      if (
        typeof start !== 'number' ||
        !Number.isSafeInteger(start) ||
        start < 0 ||
        page.length > 20 ||
        (typeof before === 'number' && start + page.length !== before)
      )
        return this.historyError.set(true);
      this.oldestMessage = start;
      if (typeof frame['canResume'] === 'boolean') this.selectedCanResume.set(frame['canResume']);
      this.playback.update(previous => (before === 'latest' ? page : [...page, ...previous]));
      this.moreMessages.set(start > 0);
    } else {
      this.playback.update(previous => [...previous, ...page]);
      this.moreMessages.set(page.length === 20);
    }
    if (this.recovery?.session === this.selected()) {
      if (page.length) this.transcriptStart.set(this.replies().length);
      if (before === undefined && this.moreMessages()) this.readSession(this.recovery.session, this.playback().length);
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
    const reply = this.replies().at(-1);
    if (typeof id !== 'string' || !reply) return;
    const tools = reply.tools ?? [];
    if (frame['kind'] === 'tool_use') {
      const name = frame['name'];
      const input = frame['input'];
      if (typeof name === 'string' && !tools.some(tool => tool.id === id))
        this.update({
          tools: [...tools, { id, name, status: 'toolRunning', ...(typeof input === 'string' && { input }) }],
          order: markTranscript(reply, { kind: 'tool', id })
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
          id: questionId,
          questions: [],
          file: { name: file['name'], operation: 'check', content: '' }
        });
        return;
      }
      const operation = file['operation'];
      if ((operation !== undefined && operation !== 'worktree') || typeof file['content'] !== 'string')
        return this.disconnect('failed');
      const previous = file['previous'];
      if (
        operation === 'worktree' &&
        previous !== undefined &&
        previous !== null &&
        (typeof previous !== 'string' || previous.length > 8192)
      ) {
        this.send({ kind: 'answer', turnId: this.turnId, questionId, answers: null });
        return;
      }
      this.pending.set({
        id: questionId,
        questions: [],
        file: {
          name: file['name'],
          content: file['content'],
          operation,
          ...(operation === 'worktree' && (previous === null || typeof previous === 'string') && { previous })
        }
      });
      return;
    }
    this.pending.set({ id: questionId, questions });
  }

  private complete(frame: Record<string, unknown>): void {
    const usage = readUsage(frame['usage']);
    if (typeof frame['text'] !== 'string' || !usage) return this.disconnect('failed');
    const sessionId = frame['sessionId'];
    const context = readContextSnapshot(frame['context']);
    const reply = this.replies().at(-1);
    this.update({
      text: frame['text'],
      result: 'complete',
      usage,
      ...(context && { context }),
      ...(reply?.order && !frame['text'].startsWith(reply.text) && { order: undefined }),
      ...(typeof sessionId === 'string' && { sessionId })
    });
    this.clearTurn();
    this.status.set('connected');
  }

  private update(patch: Partial<CodingReply>): void {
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
    if (this.busy()) this.recentHistoryStale.set(true);
    this.busy.set(false);
    this.pending.set(null);
  }
}

/** 环境级单例：工厂只依赖 root 可见的服务；配对记录器由有桌面本地库上下文的组件绑定。 */
export const CODING_SESSION = new InjectionToken('CodingSession', {
  factory: () => new CodingSession(inject(GatewayConnections))
});
