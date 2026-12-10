import { getRxDBChangeEntityIdQueryValues } from '@aiao/rxdb';
import { I18N } from '@aiao/rxdb-i18n-angular';
import { StorageFileMeta } from '@aiao/rxdb-plugin-storage';
import { DOCUMENT, PlatformLocation } from '@angular/common';
import { Service, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import {
  DesktopBackupError,
  MAX_DESKTOP_BACKUP_BYTES,
  decodeDesktopBackup,
  encodeDesktopBackup
} from '../data/desktop-backup-archive';
import { DesktopData, keyIs } from '../data/desktop-data';
import { dataLocation } from '../data/desktop-data-location';
import {
  createDesktopDatabase,
  desktopBackendOf,
  loadDesktopSqlite,
  type DesktopNativeBackend
} from '../data/desktop-database';
import { DATA_WRITE_LOCK } from '../data/desktop-location-guard';
import { RESTORE_LOCK, recoverPendingRestore, restoreDesktopData } from '../data/desktop-restore';
import { runRestoreWorker } from '../data/desktop-restore-client';
import { TAURI_WORKSPACE_ORIGIN } from '../data/desktop-runtime';
import { DesktopStorageAudit, assertCompletedDiskState, auditDesktopStorage } from '../data/desktop-storage-audit';
import { collectDesktopBodies, storageInventory } from '../data/desktop-storage-io';
import { DESKTOP_SCHEMA_VERSION } from '../data/schema-version';
import { SystemPreference } from '../data/system-preference.entity';
import { PREFERENCES_LOCK } from '../data/tab-sync';
import { DesktopFile } from '../disk/desktop-file.entity';
import { CLADUE_PAIRING_KEY } from './cladue-pairing';
import { FileSystem } from './file-system';

const ALL = { combinator: 'and' as const, rules: [] };

export type DesktopStorageHealth =
  | { readonly kind: 'tauri'; readonly path: string | null; readonly error: string | null }
  | {
      readonly kind: 'browser';
      readonly usage: number | null;
      readonly quota: number | null;
      readonly persisted: boolean;
      readonly opfs: boolean;
      readonly error: string | null;
    };

@Service({ autoProvided: false })
export class DesktopBackup {
  private readonly data = inject(DesktopData);
  private readonly fs = inject(FileSystem);
  private readonly document = inject(DOCUMENT);
  private readonly baseHref = inject(PlatformLocation).getBaseHrefFromDOM();
  private readonly backend = desktopBackendOf(this.data.database);
  private readonly i18nRuntime = inject(I18N);
  private readonly locale = toSignal(this.i18nRuntime.locale$, { requireSync: true });

  get storageKind(): DesktopStorageHealth['kind'] {
    return this.backend.kind;
  }

  inspect(archive: Blob) {
    return decodeDesktopBackup(archive, DESKTOP_SCHEMA_VERSION);
  }

  /** 磁盘操作、存储文件体与快照互斥；应用记录由 SQLite 的一致读取事务保证。 */
  async export(): Promise<Blob> {
    return this.fs.run(async () =>
      this.data.database.storage.runExclusive(async () => {
        const [found, { requireSqliteAdapter }] = await Promise.all([
          this.data.database.getAdapter(this.backend.name),
          loadDesktopSqlite()
        ]);
        const adapter = requireSqliteAdapter(found, this.t('error.backup.adapterUnavailable'));
        const chunks: Uint8Array<ArrayBuffer>[] = [];
        let size = 0;
        const sink = new WritableStream({
          write: chunk => {
            size += chunk.byteLength;
            if (size > MAX_DESKTOP_BACKUP_BYTES)
              throw new DesktopBackupError('too_large', this.t('error.backup.tooLarge'));
            chunks.push(chunk.slice());
          }
        });
        /* D-31/D-33：本机配对码不进桌面备份——在偏好写锁内先摘除该行，快照后原样写回。 */
        let pairingRestoreError: unknown;
        try {
          await this.data.tabs.exclusive(async () => {
            const preferences = await this.data.repository(SystemPreference);
            const [existing] = await preferences.find({ where: keyIs(CLADUE_PAIRING_KEY), limit: 1 });
            try {
              if (existing) {
                await preferences.remove(existing);
                /* 变更日志里该行的全部历史事件（含这次删除）同样载有配对码，一并摘除，归档不留字节痕迹（D-33）。
                   entityId 列里编码值与历史原值两种格式都要删（平台助手生成 IN 列表的两种形态）。
                   internalQuery 是契约外用法（旁路队列直连连接），仅限此类摘除场景：失败时下方 finally 仍会写回配对行；
                   已删除的日志历史不恢复（当前无 sync / undo 消费者，审计行损失可接受；接入同步前须改为事务内摘除）。 */
                const changeIds = getRxDBChangeEntityIdQueryValues([existing.id]);
                await adapter.internalQuery(
                  `DELETE FROM "rxdb$rxdb_change" WHERE "entityId" IN (${changeIds.map(() => '?').join(', ')})`,
                  changeIds
                );
              }
              await adapter.backup(sink);
            } finally {
              if (existing) {
                try {
                  await preferences.create(
                    this.data.instantiate(SystemPreference, { key: CLADUE_PAIRING_KEY, value: existing.value })
                  );
                } catch (error: unknown) {
                  pairingRestoreError = error;
                }
              }
            }
          }, PREFERENCES_LOCK);
        } catch (error: unknown) {
          /* 快照与写回同时失败：备份错误原样传播，写回失败只能记录——配对行已随摘除消失，用户会再次被要求配对。 */
          if (pairingRestoreError !== undefined)
            console.error('Failed to restore cladue pairing row after backup snapshot', pairingRestoreError);
          throw error;
        }
        /* 摘除后写回失败：配对记录已从库里消失。快照本身完整，但要向调用方报清楚需要重新配对。 */
        if (pairingRestoreError !== undefined) {
          throw new Error(
            `${this.t('error.backup.pairingRestore')}${
              pairingRestoreError instanceof Error ? `: ${pairingRestoreError.message}` : ''
            }`,
            { cause: pairingRestoreError }
          );
        }
        const { metas, files } = await collectDesktopBodies(
          this.data.database.storage,
          MAX_DESKTOP_BACKUP_BYTES - size
        );
        assertCompletedDiskState(await (await this.data.repository(SystemPreference)).find({ where: ALL }));
        const rows = await (await this.data.repository(DesktopFile)).find({ where: ALL });
        const audit = auditDesktopStorage(
          rows,
          metas,
          files.map(file => ({ path: file.path.join('/'), size: file.blob.size }))
        );
        if (audit.issues.length)
          throw new Error(this.t('error.backup.firstAidFirst', { issues: audit.issues.join(' ') }));
        return encodeDesktopBackup({
          schema: DESKTOP_SCHEMA_VERSION,
          createdAt: new Date().toISOString(),
          sourceOrigin: this.backend.kind === 'tauri' ? TAURI_WORKSPACE_ORIGIN : location.origin,
          database: new Blob(chunks),
          files
        });
      })
    );
  }

  /** 浏览器交给下载管理；安装版等待用户选择并由宿主确认落盘。 */
  async exportToDisk(): Promise<number | null> {
    const archive = await this.export();
    if (this.backend.kind === 'tauri') return (await this.backend.saveBackup(archive)) ? archive.size : null;
    const url = URL.createObjectURL(archive);
    const link = this.document.createElement('a');
    link.href = url;
    link.download = `desktop-${new Date().toISOString().slice(0, 10)}.aiao-backup`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
    return archive.size;
  }

  /** 确认和未保存协商由界面先完成；恢复锁覆盖临时目标清理与新目标创建。 */
  async restore(archive: Blob): Promise<void> {
    await this.inspect(archive);
    this.data.locationGuard.assertCurrent();
    await this.data.tabs.exclusive(
      () =>
        restoreDesktopData(
          {
            storage: this.backend.kind === 'tauri' ? this.backend.selectionStorage : localStorage,
            generation: () =>
              [...crypto.getRandomValues(new Uint8Array(6))].map(byte => byte.toString(16).padStart(2, '0')).join(''),
            prepare: generation => this.prepareRestore(generation, archive),
            discard: generation => this.discardRestore(generation),
            exclusiveWrite: task =>
              this.fs.run(() => navigator.locks.request(DATA_WRITE_LOCK, { mode: 'exclusive' }, task))
          },
          this.data.locationGuard.location.generation
        ),
      RESTORE_LOCK
    );
  }

  cleanupInterruptedRestore(): Promise<void> {
    return this.data.tabs.exclusive(
      () =>
        recoverPendingRestore({
          storage: this.backend.kind === 'tauri' ? this.backend.selectionStorage : localStorage,
          discard: generation => this.discardRestore(generation)
        }),
      RESTORE_LOCK
    );
  }

  async health(): Promise<DesktopStorageHealth> {
    if (this.backend.kind === 'tauri') {
      let path: string | null = null;
      try {
        path = await this.backend.workspacePath();
        await this.data.ready;
        return { kind: 'tauri', path, error: null };
      } catch (error) {
        return { kind: 'tauri', path, error: error instanceof Error ? error.message : String(error) };
      }
    }
    try {
      const estimate = await navigator.storage.estimate();
      const persisted = await navigator.storage.persisted();
      await navigator.storage.getDirectory();
      return {
        kind: 'browser',
        usage: estimate.usage ?? null,
        quota: estimate.quota ?? null,
        persisted,
        opfs: true,
        error: null
      };
    } catch (error) {
      return {
        kind: 'browser',
        usage: null,
        quota: null,
        persisted: false,
        opfs: false,
        error: error instanceof Error ? error.message : String(error)
      };
    }
  }

  async persist(): Promise<boolean> {
    if (this.backend.kind === 'tauri') throw new Error(this.t('error.diskutil.browserPersistenceOnly'));
    return navigator.storage.persist();
  }

  async check(repair = false): Promise<DesktopStorageAudit> {
    return this.fs.run(() =>
      this.data.database.storage.runExclusive(async () => {
        const filesystem = this.backend.filesystem(this.data.locationGuard.location.filesRoot);
        try {
          const rows = await (await this.data.repository(DesktopFile)).find({ where: ALL });
          const metas = await this.data.database.storage.listAllMetas();
          const audit = auditDesktopStorage(rows, metas, await storageInventory(filesystem));
          if (!repair) return audit;
          if (audit.issues.length) throw new Error(this.t('error.backup.repairStopped'));
          const repository = await this.data.repository(StorageFileMeta);
          for (const meta of metas.filter(item => audit.orphanMetaIds.includes(item.id))) {
            await repository.remove(meta);
            await filesystem.removeFile(meta.opfsPath);
          }
          for (const path of audit.orphanPaths) await filesystem.removeFile(path);
          return auditDesktopStorage(
            rows,
            await this.data.database.storage.listAllMetas(),
            await storageInventory(filesystem)
          );
        } finally {
          filesystem.dispose();
        }
      })
    );
  }

  private prepareRestore(generation: string, archive: Blob): Promise<void> {
    if (this.backend.kind === 'tauri') return this.prepareNativeRestore(this.backend, generation, archive);
    return runRestoreWorker(
      new Worker(new URL('../data/desktop-restore.worker', import.meta.url), {
        type: 'module',
        name: 'aiao-desktop-restore'
      }),
      { generation, archive, baseHref: this.baseHref }
    );
  }

  private discardRestore(generation: string): Promise<void> {
    if (this.backend.kind === 'tauri') return this.backend.discard(generation);
    return runRestoreWorker(
      new Worker(new URL('../data/desktop-restore.worker', import.meta.url), {
        type: 'module',
        name: 'aiao-desktop-restore-discard'
      }),
      { generation, baseHref: this.baseHref }
    );
  }

  private async prepareNativeRestore(backend: DesktopNativeBackend, generation: string, archive: Blob): Promise<void> {
    const target = dataLocation(generation);
    const database = createDesktopDatabase(this.baseHref, { location: target, native: backend });
    const filesystem = backend.filesystem(target.filesRoot);
    try {
      const { prepareDesktopGeneration } = await import('../data/desktop-restore-prepare');
      await prepareDesktopGeneration(database, await database.getAdapter(backend.name), filesystem, archive);
    } finally {
      filesystem.dispose();
      await database.destroy();
    }
  }

  private t(key: string, params: Record<string, unknown> = {}): string {
    this.locale();
    return this.i18nRuntime.t(key, params);
  }
}
