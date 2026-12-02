import { Entity, EntityBase, PropertyType, RxDB, SyncType } from '@aiao/rxdb';
import { DESKTOP_ADAPTER, loadDesktopSqlite, localOptions } from '../../data/desktop-database';
import type { DesktopLocationGuard } from '../../data/desktop-location-guard';
import { USER_PROFILE } from '../../shared/user-profile';

export interface OverlayRow {
  path: string;
  change: 'added' | 'modified' | 'deleted';
  oid: string | null;
  version: string;
  size: number;
  baseCommit: string;
  capturedAt: number;
}

@Entity({
  name: 'WorkingTreeOverlay', tableName: 'working_tree_overlay', namespace: 'overlay',
  properties: [
    { name: 'scope', type: PropertyType.string, required: true },
    { name: 'path', type: PropertyType.string, required: true },
    { name: 'metadata', type: PropertyType.json, required: true },
    { name: 'remoteMissing', type: PropertyType.boolean, required: true }
  ],
  indexes: [{ name: 'overlay_path', properties: ['scope', 'path'], unique: true }]
})
export class WorkingTreeOverlay extends EntityBase {
  declare scope: string;
  declare path: string;
  declare metadata: OverlayRow;
  declare remoteMissing: boolean;
}

/** 独立 SQLite 库只存元数据，桌面卷的数据库归档和文件体枚举均不包含它。 */
export function overlayDatabase(baseHref: string, location: DesktopLocationGuard) {
  const db = new RxDB({
    dbName: `${location.location.databaseName}-overlay-v1`, context: { userId: USER_PROFILE.shortName },
    entities: [WorkingTreeOverlay], sync: { local: { adapter: DESKTOP_ADAPTER }, type: SyncType.None }
  });
  db.adapter(DESKTOP_ADAPTER, async rxdb => {
    const [{ RxDBAdapterSqlite }, options] = await Promise.all([loadDesktopSqlite(), localOptions(baseHref, {})]);
    return new RxDBAdapterSqlite(rxdb, options);
  });
  db.init();
  return {
    close: () => db.destroy(),
    apply: (scope: string, full: boolean, rows: readonly OverlayRow[], removed: readonly string[]) => location.write(async () => {
      const adapter = await db.connect(DESKTOP_ADAPTER);
      return adapter.transaction(async executor => {
        const repository = executor.getRepository(WorkingTreeOverlay);
        const where = { combinator: 'and' as const, rules: [{ field: 'scope' as const, operator: '=' as const, value: scope }] };
        const before = new Map((await repository.find({ where })).map(row => [row.path, row]));
        const missing = new Set(full ? before.keys() : removed);
        for (const metadata of rows) {
          missing.delete(metadata.path);
          const prior = before.get(metadata.path);
          if (!prior) await repository.create(db.entityManager.instantiate(WorkingTreeOverlay, { scope, path: metadata.path, metadata, remoteMissing: false }));
          else if (prior.metadata.version !== metadata.version || prior.remoteMissing) await repository.update(prior, { metadata, remoteMissing: false });
        }
        for (const path of missing) {
          const prior = before.get(path);
          if (prior && !prior.remoteMissing) await repository.update(prior, { remoteMissing: true });
        }
        return (await repository.find({ where })).map(row => ({ ...row.metadata, remoteMissing: row.remoteMissing }));
      });
    })
  };
}
