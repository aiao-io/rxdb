import { RxDBIdentityMismatchError, RxDBPartialSyncError, type RxDB, type SyncResult } from '@aiao/rxdb';
import { SupabaseDataError } from '@aiao/rxdb-adapter-supabase';
import { RemoteBackendMismatchError } from '@aiao/rxdb-plugin-sync';
import { BackendRxdbAccessError } from './backend-rxdb-auth.ts';
import type { BackendRxdbSession } from './backend-rxdb.ts';

export type BackendRxdbLifecycleState = 'idle' | 'starting' | 'online' | 'paused' | 'retrying' | 'closed' | 'error';

export interface BackendRxdbLifecycleOptions {
  syncIntervalMs?: number;
  retryDelayMs?: number;
  maxRetryDelayMs?: number;
  onStateChange?: (state: BackendRxdbLifecycleState) => void;
  onError?: (error: unknown) => void;
}

export interface BackendRxdbSyncResult {
  branches: unknown;
  sync: SyncResult;
}

const DEFAULT_SYNC_INTERVAL_MS = 30_000;
const DEFAULT_RETRY_DELAY_MS = 1_000;
const DEFAULT_MAX_RETRY_DELAY_MS = 60_000;

function needsIntervention(error: unknown): boolean {
  if (error instanceof AggregateError) return error.errors.some(needsIntervention);
  if (error instanceof RxDBPartialSyncError) return needsIntervention(error.cause);
  if (error instanceof SupabaseDataError)
    return ['42501', 'PT401', 'PT403', 'PT409', 'PGRST301', 'PGRST303'].includes(error.code ?? '');
  return (
    error instanceof BackendRxdbAccessError ||
    error instanceof RemoteBackendMismatchError ||
    error instanceof RxDBIdentityMismatchError
  );
}

export class BackendRxdbLifecycle {
  #state: BackendRxdbLifecycleState = 'idle';
  #timer: ReturnType<typeof setTimeout> | null = null;
  #syncPromise: Promise<BackendRxdbSyncResult> | null = null;
  #retryDelayMs: number;
  #closed = false;

  readonly #syncIntervalMs: number;
  readonly #maxRetryDelayMs: number;
  readonly #onStateChange?: (state: BackendRxdbLifecycleState) => void;
  readonly #onError?: (error: unknown) => void;

  readonly #session: BackendRxdbSession;

  get state(): BackendRxdbLifecycleState {
    return this.#state;
  }

  constructor(session: BackendRxdbSession, options: BackendRxdbLifecycleOptions = {}) {
    this.#session = session;
    this.#syncIntervalMs = positiveDuration(options.syncIntervalMs ?? DEFAULT_SYNC_INTERVAL_MS, 'syncIntervalMs');
    this.#retryDelayMs = positiveDuration(options.retryDelayMs ?? DEFAULT_RETRY_DELAY_MS, 'retryDelayMs');
    this.#maxRetryDelayMs = positiveDuration(options.maxRetryDelayMs ?? DEFAULT_MAX_RETRY_DELAY_MS, 'maxRetryDelayMs');
    if (this.#retryDelayMs > this.#maxRetryDelayMs)
      throw new Error('maxRetryDelayMs must be greater than or equal to retryDelayMs');
    this.#onStateChange = options.onStateChange;
    this.#onError = options.onError;
  }

  async start(): Promise<BackendRxdbSyncResult> {
    if (this.#closed) throw new Error('backend RxDB lifecycle is closed');
    if (this.#state === 'online') return this.syncNow();
    if (this.#state === 'starting' && this.#syncPromise) return this.#syncPromise;
    this.#setState('starting');
    return this.#cycle();
  }

  async syncNow(): Promise<BackendRxdbSyncResult> {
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

  async resume(): Promise<BackendRxdbSyncResult> {
    if (this.#closed) throw new Error('backend RxDB lifecycle is closed');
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

  async #runSync(): Promise<BackendRxdbSyncResult> {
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
        'backend RxDB sync failed'
      );
    if (sync.pushResult.rejected) throw new Error(`backend RxDB push rejected: ${sync.pushResult.rejected}`);
    if (sync.pushResult.failed) throw new Error(`backend RxDB push failed: ${sync.pushResult.failed}`);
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
    if (this.#closed) throw new Error('backend RxDB lifecycle is closed');
    if (this.#state === 'paused') throw new Error('backend RxDB lifecycle is paused');
  }

  async #cycle(): Promise<BackendRxdbSyncResult> {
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

  #setState(state: BackendRxdbLifecycleState): void {
    if (this.#state === state) return;
    this.#state = state;
    this.#onStateChange?.(state);
  }
}

function positiveDuration(value: number, name: string): number {
  if (!Number.isSafeInteger(value) || value < 1) throw new Error(`${name} must be a positive integer`);
  return value;
}

export function createBackendRxdbLifecycleSession(
  session: BackendRxdbSession,
  options?: BackendRxdbLifecycleOptions
): BackendRxdbLifecycle {
  return new BackendRxdbLifecycle(session, options);
}

export type BackendRxdbLifecycleDb = Pick<RxDB, 'syncManager'>;
