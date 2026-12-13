import { AiaoRxIdentityMismatchError, AiaoRxPartialSyncError, type AiaoRx, type SyncResult } from '@aiao/rx';
import { SupabaseDataError } from '@aiao/rx-adapter-supabase';
import { RemoteBackendMismatchError } from '@aiao/rx-plugin-sync';
import { BackendAiaoRxAccessError } from './backend-rx-auth.ts';
import type { BackendAiaoRxSession } from './backend-rx.ts';

export type BackendAiaoRxLifecycleState = 'idle' | 'starting' | 'online' | 'paused' | 'retrying' | 'closed' | 'error';

export interface BackendAiaoRxLifecycleOptions {
  syncIntervalMs?: number;
  retryDelayMs?: number;
  maxRetryDelayMs?: number;
  onStateChange?: (state: BackendAiaoRxLifecycleState) => void;
  onError?: (error: unknown) => void;
}

export interface BackendAiaoRxSyncResult {
  branches: unknown;
  sync: SyncResult;
}

const DEFAULT_SYNC_INTERVAL_MS = 30_000;
const DEFAULT_RETRY_DELAY_MS = 1_000;
const DEFAULT_MAX_RETRY_DELAY_MS = 60_000;

function needsIntervention(error: unknown): boolean {
  if (error instanceof AggregateError) return error.errors.some(needsIntervention);
  if (error instanceof AiaoRxPartialSyncError) return needsIntervention(error.cause);
  if (error instanceof SupabaseDataError)
    return ['42501', 'PT401', 'PT403', 'PT409', 'PGRST301', 'PGRST303'].includes(error.code ?? '');
  return (
    error instanceof BackendAiaoRxAccessError ||
    error instanceof RemoteBackendMismatchError ||
    error instanceof AiaoRxIdentityMismatchError
  );
}

export class BackendAiaoRxLifecycle {
  #state: BackendAiaoRxLifecycleState = 'idle';
  #timer: ReturnType<typeof setTimeout> | null = null;
  #syncPromise: Promise<BackendAiaoRxSyncResult> | null = null;
  #retryDelayMs: number;
  #closed = false;

  readonly #syncIntervalMs: number;
  readonly #maxRetryDelayMs: number;
  readonly #onStateChange?: (state: BackendAiaoRxLifecycleState) => void;
  readonly #onError?: (error: unknown) => void;

  readonly #session: BackendAiaoRxSession;

  get state(): BackendAiaoRxLifecycleState {
    return this.#state;
  }

  constructor(session: BackendAiaoRxSession, options: BackendAiaoRxLifecycleOptions = {}) {
    this.#session = session;
    this.#syncIntervalMs = positiveDuration(options.syncIntervalMs ?? DEFAULT_SYNC_INTERVAL_MS, 'syncIntervalMs');
    this.#retryDelayMs = positiveDuration(options.retryDelayMs ?? DEFAULT_RETRY_DELAY_MS, 'retryDelayMs');
    this.#maxRetryDelayMs = positiveDuration(options.maxRetryDelayMs ?? DEFAULT_MAX_RETRY_DELAY_MS, 'maxRetryDelayMs');
    if (this.#retryDelayMs > this.#maxRetryDelayMs)
      throw new Error('maxRetryDelayMs must be greater than or equal to retryDelayMs');
    this.#onStateChange = options.onStateChange;
    this.#onError = options.onError;
  }

  async start(): Promise<BackendAiaoRxSyncResult> {
    if (this.#closed) throw new Error('backend AiaoRx lifecycle is closed');
    if (this.#state === 'online') return this.syncNow();
    if (this.#state === 'starting' && this.#syncPromise) return this.#syncPromise;
    this.#setState('starting');
    return this.#cycle();
  }

  async syncNow(): Promise<BackendAiaoRxSyncResult> {
    this.#assertActive();
    if (this.#syncPromise) return this.#syncPromise;
    const sync = this.#runSync();
    this.#syncPromise = sync;
    try {
      return await sync;
    } catch (error) {
      if (needsIntervention(error)) this.pause();
      this.#onError?.(error);
      throw error;
    } finally {
      if (this.#syncPromise === sync) this.#syncPromise = null;
    }
  }

  pause(): void {
    if (this.#closed) return;
    this.#clearTimer();
    this.#setState('paused');
  }

  async resume(): Promise<BackendAiaoRxSyncResult> {
    if (this.#closed) throw new Error('backend AiaoRx lifecycle is closed');
    if (this.#state === 'paused') await this.#syncPromise?.catch(() => undefined);
    return this.start();
  }

  async close(): Promise<void> {
    if (this.#closed) return;
    this.#closed = true;
    this.#clearTimer();
    this.#setState('closed');
    await this.#syncPromise?.catch(() => undefined);
    await this.#session.close();
  }

  async #runSync(): Promise<BackendAiaoRxSyncResult> {
    const db = this.#session.db;
    await this.#session.assertSyncAccess();
    this.#assertActive();
    const branches = await db.syncManager.syncBranches();
    this.#assertActive();
    const sync = await db.syncManager.sync();
    this.#assertActive();
    const failures = [...sync.pullResult.failures, ...sync.pushResult.failures];
    if (sync.pushResult.rejected) this.pause();
    if (failures.length === 1) throw failures[0].error;
    if (failures.length > 1)
      throw new AggregateError(
        failures.map(failure => failure.error),
        'backend AiaoRx sync failed'
      );
    if (sync.pushResult.rejected) throw new Error(`backend AiaoRx push rejected: ${sync.pushResult.rejected}`);
    if (sync.pushResult.failed) throw new Error(`backend AiaoRx push failed: ${sync.pushResult.failed}`);
    return { branches, sync };
  }

  #schedule(delayMs: number): void {
    this.#clearTimer();
    if (this.#closed || this.#state === 'paused') return;
    this.#timer = setTimeout(() => {
      this.#timer = null;
      void this.#cycle().catch(() => undefined);
    }, delayMs);
  }

  #assertActive(): void {
    if (this.#closed) throw new Error('backend AiaoRx lifecycle is closed');
    if (this.#state === 'paused') throw new Error('backend AiaoRx lifecycle is paused');
  }

  async #cycle(): Promise<BackendAiaoRxSyncResult> {
    try {
      const result = await this.syncNow();
      this.#assertActive();
      this.#retryDelayMs = Math.min(this.#retryDelayMs, DEFAULT_RETRY_DELAY_MS);
      this.#setState('online');
      this.#schedule(this.#syncIntervalMs);
      return result;
    } catch (error) {
      if (!this.#closed && this.#state !== 'paused') {
        this.#setState('retrying');
        this.#schedule(this.#retryDelayMs);
        this.#retryDelayMs = Math.min(this.#retryDelayMs * 2, this.#maxRetryDelayMs);
      }
      throw error;
    }
  }

  #clearTimer(): void {
    if (this.#timer) clearTimeout(this.#timer);
    this.#timer = null;
  }

  #setState(state: BackendAiaoRxLifecycleState): void {
    if (this.#state === state) return;
    this.#state = state;
    this.#onStateChange?.(state);
  }
}

function positiveDuration(value: number, name: string): number {
  if (!Number.isSafeInteger(value) || value < 1) throw new Error(`${name} must be a positive integer`);
  return value;
}

export function createBackendAiaoRxLifecycleSession(
  session: BackendAiaoRxSession,
  options?: BackendAiaoRxLifecycleOptions
): BackendAiaoRxLifecycle {
  return new BackendAiaoRxLifecycle(session, options);
}

export type BackendAiaoRxLifecycleDb = Pick<AiaoRx, 'syncManager'>;
