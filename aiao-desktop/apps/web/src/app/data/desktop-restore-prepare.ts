import type { AiaoRx, IAiaoRxAdapter } from '@aiao/rx';
import type { StorageFilesystem } from '@aiao/rx-plugin-storage';

import { DesktopFile } from '../disk/desktop-file.entity';
import { MAX_DESKTOP_BACKUP_BYTES, decodeDesktopBackup } from './desktop-backup-archive';
import { DESKTOP_ADAPTER, desktopBackendOf } from './desktop-database';
import { isNativeDesktop } from './desktop-runtime';
import { adapterInspector, requireSqliteAdapter } from './desktop-sqlite';
import { assertCompletedDiskState, auditDesktopStorage } from './desktop-storage-audit';
import { collectDesktopBodies, matchDesktopBodies, writeDesktopBodies } from './desktop-storage-io';
import { DESKTOP_ENTITIES } from './entities';
import { probeSchema } from './schema-probe';
import { DESKTOP_SCHEMA_VERSION, planSchema } from './schema-version';
import { SystemPreference } from './system-preference.entity';

/** 校验后写入独立代际，读回数据库、目录和文件体；不切换活动工作区。 */
export async function prepareDesktopGeneration(
  database: AiaoRx,
  found: IAiaoRxAdapter,
  filesystem: StorageFilesystem,
  archive: Blob
): Promise<void> {
  const adapter = requireSqliteAdapter(found, 'The restore adapter is unavailable.');
  const backup = await decodeDesktopBackup(archive, DESKTOP_SCHEMA_VERSION);
  const backend = desktopBackendOf(database);
  const fromNative = isNativeDesktop(backup.manifest.sourceOrigin);
  const sourceAdapterName =
    fromNative !== (backend.kind === 'tauri') ?
      fromNative ? 'sqlite-tauri'
      : DESKTOP_ADAPTER
    : undefined;
  await adapter.restore(backup.database.stream(), { sourceAdapterName });
  await adapter.connect();
  const plan = planSchema(await probeSchema(adapterInspector(adapter), DESKTOP_ENTITIES));
  if (plan.kind !== 'current') throw new Error('The restored database does not have the expected desktop schema.');
  await database.connect(backend.name);
  assertCompletedDiskState(
    await adapter.getRepository(SystemPreference).find({ where: { combinator: 'and', rules: [] } })
  );
  const metas = await database.storage.listAllMetas();
  const rows = await adapter.getRepository(DesktopFile).find({ where: { combinator: 'and', rules: [] } });
  matchDesktopBodies(metas, backup.files);
  const audit = auditDesktopStorage(
    rows,
    metas,
    backup.files.map(file => ({ path: file.path.join('/'), size: file.blob.size }))
  );
  if (audit.issues.length) throw new Error(audit.issues.join('\n'));
  await filesystem.ensureRoot();
  await writeDesktopBodies(filesystem, backup.files);
  const restored = await collectDesktopBodies(database.storage, MAX_DESKTOP_BACKUP_BYTES);
  await verifyContents(backup.files, restored.files);
}

async function verifyContents(
  expected: readonly { path: readonly string[]; blob: Blob }[],
  actual: readonly { path: readonly string[]; blob: Blob }[]
): Promise<void> {
  const files = new Map(actual.map(file => [file.path.join('/'), file.blob]));
  for (const file of expected) {
    const restored = files.get(file.path.join('/'));
    if (!restored || restored.size !== file.blob.size) throw new Error('Restored file verification failed.');
    const before = new Uint8Array(await file.blob.arrayBuffer());
    const after = new Uint8Array(await restored.arrayBuffer());
    if (!before.every((byte, index) => after[index] === byte)) throw new Error('Restored file verification failed.');
  }
}
