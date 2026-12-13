import { isAiaoRxBackupError } from '@aiao/rx';
import { AiaoRxAdapterSqlite } from '@aiao/rx-adapter-sqlite-wasm';
import { createOpfsStorageFilesystem } from '@aiao/rx-plugin-storage';

import { dataLocation, requireRestoreGeneration } from './desktop-data-location';
import { DESKTOP_ADAPTER, createDesktopDatabase } from './desktop-database';
import { prepareDesktopGeneration } from './desktop-restore-prepare';
import { LOCK_RETRY_DELAYS, retryOnLockContention } from './lock-retry';

export interface DesktopRestoreRequest {
  readonly generation: string;
  readonly baseHref: string;
  readonly archive?: Blob;
}

export type DesktopRestoreReply =
  { readonly ok: true } | { readonly ok: false; readonly message: string; readonly code?: 'storage_full' };

async function execute(scope: DedicatedWorkerGlobalScope, data: unknown): Promise<void> {
  const discard = scope.name === 'aiao-desktop-restore-discard';
  if (!discard && scope.name !== 'aiao-desktop-restore') throw new Error('Unknown restore worker.');
  if (!data || typeof data !== 'object') throw new Error('Invalid restore request.');
  const { generation, baseHref, archive } = data as Record<string, unknown>;
  const location = dataLocation(requireRestoreGeneration(generation));
  if (
    typeof baseHref !== 'string' ||
    new URL(`${baseHref}sqlite-wasm/wa-sqlite.wasm`, scope.location.href).origin !== scope.location.origin
  )
    throw new Error('Invalid restore base URL.');

  const database = createDesktopDatabase(baseHref, { location, inWorker: true });
  const filesystem = createOpfsStorageFilesystem(location.filesRoot, { localAdapterName: DESKTOP_ADAPTER });
  try {
    const adapter = await database.getAdapter(DESKTOP_ADAPTER);
    if (!(adapter instanceof AiaoRxAdapterSqlite)) throw new Error('The restore adapter is unavailable.');
    if (discard) {
      await retryOnLockContention(
        () => adapter.cleanupIncompleteRestore(),
        LOCK_RETRY_DELAYS,
        error => isAiaoRxBackupError(error, 'target_busy')
      );
      await adapter.disconnect();
      await adapter.dropStorage();
      await removeFilesRoot(location.filesRoot);
      return;
    }
    if (!(archive instanceof Blob)) throw new Error('No backup was selected.');
    await prepareDesktopGeneration(database, adapter, filesystem, archive);
  } finally {
    filesystem.dispose();
    await database.destroy();
  }
}

async function removeFilesRoot(name: string): Promise<void> {
  const root = await navigator.storage.getDirectory();
  try {
    await root.removeEntry(name, { recursive: true });
  } catch (error) {
    if (!(error instanceof DOMException && error.name === 'NotFoundError')) throw error;
  }
}

if (self instanceof DedicatedWorkerGlobalScope) {
  const scope = self;
  scope.onmessage = (event: MessageEvent<unknown>) => {
    // 专用 Worker 只从创建者持有的端口接收消息，浏览器投递时 origin 为空、source 为 null。
    if (!event.isTrusted || event.origin !== '' || event.source !== null) return;
    scope.onmessage = null;
    void execute(scope, event.data).then(
      () => scope.postMessage({ ok: true } satisfies DesktopRestoreReply),
      (error: unknown) => {
        const message = error instanceof Error ? error.message : String(error);
        const storageFull =
          isAiaoRxBackupError(error, 'storage_full') ||
          (error instanceof DOMException && error.name === 'QuotaExceededError');
        scope.postMessage(
          (storageFull ?
            { ok: false, code: 'storage_full', message }
          : { ok: false, message }) satisfies DesktopRestoreReply
        );
      }
    );
  };
}
