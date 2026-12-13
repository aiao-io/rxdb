import { AiaoRx, Entity, EntityBase, PropertyType, SyncType } from '@aiao/rx';
import { DESKTOP_ADAPTER, loadDesktopSqlite, localOptions } from '../../data/desktop-database';
import type { DesktopLocationGuard } from '../../data/desktop-location-guard';
import { USER_PROFILE } from '../../shared/user-profile';

export interface SavedCheckout {
  origin: string;
  branch: string;
  baseCommit: string;
}

@Entity({
  name: 'RemoteCheckout',
  tableName: 'remote_checkout',
  namespace: 'overlay',
  properties: [
    { name: 'scope', type: PropertyType.string, required: true },
    { name: 'origin', type: PropertyType.string, required: true },
    { name: 'branch', type: PropertyType.string, required: true },
    { name: 'baseCommit', type: PropertyType.string, required: true }
  ],
  indexes: [{ name: 'remote_checkout_branch', properties: ['scope', 'origin', 'branch'], unique: true }]
})
class RemoteCheckout extends EntityBase implements SavedCheckout {
  declare scope: string;
  declare origin: string;
  declare branch: string;
  declare baseCommit: string;
}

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
  name: 'WorkingTreeOverlay',
  tableName: 'working_tree_overlay',
  namespace: 'overlay',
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

@Entity({
  name: 'OverlayClearance',
  tableName: 'overlay_clearance',
  namespace: 'overlay',
  properties: [
    { name: 'scope', type: PropertyType.string, required: true },
    { name: 'path', type: PropertyType.string, required: true },
    { name: 'signature', type: PropertyType.string, required: true }
  ],
  indexes: [{ name: 'overlay_clearance_path', properties: ['scope', 'path'], unique: true }]
})
class OverlayClearance extends EntityBase {
  declare scope: string;
  declare path: string;
  declare signature: string;
}

const signature = (row: OverlayRow) => JSON.stringify([row.baseCommit, row.change, row.oid]);
const scoped = (scope: string) => ({
  combinator: 'and' as const,
  rules: [{ field: 'scope' as const, operator: '=' as const, value: scope }]
});

/** 独立 SQLite 库只存元数据，桌面卷的数据库归档和文件体枚举均不包含它。 */
export function overlayDatabase(baseHref: string, location: DesktopLocationGuard) {
  const db = new AiaoRx({
    dbName: `${location.location.databaseName}-overlay-v1`,
    context: { userId: USER_PROFILE.shortName },
    entities: [WorkingTreeOverlay, OverlayClearance, RemoteCheckout],
    sync: { local: { adapter: DESKTOP_ADAPTER }, type: SyncType.None }
  });
  db.adapter(DESKTOP_ADAPTER, async rx => {
    const [{ AiaoRxAdapterSqlite }, options] = await Promise.all([loadDesktopSqlite(), localOptions(baseHref, {})]);
    return new AiaoRxAdapterSqlite(rx, options);
  });
  db.init();
  return {
    close: () => db.destroy(),
    checkouts: (scope: string, current: SavedCheckout | null): Promise<SavedCheckout[]> =>
      location.write(async () => {
        const adapter = await db.connect(DESKTOP_ADAPTER);
        return adapter.transaction(async executor => {
          const checkouts = executor.getRepository(RemoteCheckout);
          const entries = await checkouts.find({ where: scoped(scope) });
          if (current) {
            const prior = entries.find(row => row.origin === current.origin && row.branch === current.branch);
            if (!prior)
              entries.push(await checkouts.create(db.entityManager.instantiate(RemoteCheckout, { scope, ...current })));
            else if (prior.baseCommit !== current.baseCommit)
              await checkouts.update(prior, { baseCommit: current.baseCommit });
          }
          return entries.map(({ origin, branch, baseCommit }) => ({ origin, branch, baseCommit }));
        });
      }),
    clearCommitted: (scope: string, versions: ReadonlyMap<string, string>) =>
      location.write(async () => {
        const adapter = await db.connect(DESKTOP_ADAPTER);
        return adapter.transaction(async executor => {
          const repository = executor.getRepository(WorkingTreeOverlay);
          const where = scoped(scope);
          const receipts = executor.getRepository(OverlayClearance);
          for (const row of await repository.find({ where })) {
            if (versions.get(row.path) !== row.metadata.version) continue;
            if (!row.remoteMissing) {
              await receipts.create(
                db.entityManager.instantiate(OverlayClearance, {
                  scope,
                  path: row.path,
                  signature: signature(row.metadata)
                })
              );
            }
            await repository.remove(row);
          }
          return (await repository.find({ where })).map(row => ({ ...row.metadata, remoteMissing: row.remoteMissing }));
        });
      }),
    apply: (scope: string, full: boolean, rows: readonly OverlayRow[], removed: readonly string[]) =>
      location.write(async () => {
        const adapter = await db.connect(DESKTOP_ADAPTER);
        return adapter.transaction(async executor => {
          const repository = executor.getRepository(WorkingTreeOverlay);
          const where = scoped(scope);
          const receipts = executor.getRepository(OverlayClearance);
          const cleared = new Map((await receipts.find({ where })).map(row => [row.path, row]));
          const before = new Map((await repository.find({ where })).map(row => [row.path, row]));
          const missing = new Set(full ? [...before.keys(), ...cleared.keys()] : removed);
          for (const metadata of rows) {
            missing.delete(metadata.path);
            const receipt = cleared.get(metadata.path);
            if (receipt?.signature === signature(metadata)) continue;
            if (receipt) await receipts.remove(receipt);
            const prior = before.get(metadata.path);
            if (!prior)
              await repository.create(
                db.entityManager.instantiate(WorkingTreeOverlay, {
                  scope,
                  path: metadata.path,
                  metadata,
                  remoteMissing: false
                })
              );
            else if (prior.metadata.version !== metadata.version || prior.remoteMissing)
              await repository.update(prior, { metadata, remoteMissing: false });
          }
          for (const path of missing) {
            const receipt = cleared.get(path);
            if (receipt) await receipts.remove(receipt);
            const prior = before.get(path);
            if (prior && !prior.remoteMissing) await repository.update(prior, { remoteMissing: true });
          }
          return (await repository.find({ where })).map(row => ({ ...row.metadata, remoteMissing: row.remoteMissing }));
        });
      })
  };
}
