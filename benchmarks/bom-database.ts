import { AiaoRx, SyncType, type AdapterRepositoryConstructor } from '@aiao/rx';
import { AiaoRxAdapterPGlite, PGliteRepository } from '@aiao/rx-adapter-pglite';
import { AiaoRxPluginBom, aiaoRxPluginBom, BOM_ENTITIES } from '@aiao/rx-plugin-bom';

export const createBomBenchmarkDatabase = async (options: { prefix: string; userId?: string; legacy?: boolean }) => {
  const db = new AiaoRx({
    dbName: `${options.prefix}-${crypto.randomUUID()}`,
    ...(options.userId === undefined ? {} : { context: { userId: options.userId } }),
    entities: [...BOM_ENTITIES],
    sync: { local: { adapter: 'pglite' }, type: SyncType.None }
  });
  const legacySystem = options.legacy ? new AiaoRxPluginBom(db).system : undefined;
  if (!options.legacy) db.use(aiaoRxPluginBom);
  const adapter = new AiaoRxAdapterPGlite(db, {
    store: 'memory',
    repositories: { BomRepository: PGliteRepository as unknown as AdapterRepositoryConstructor<AiaoRxAdapterPGlite> }
  });
  db.adapter('pglite', () => adapter);
  await db.connect('pglite');
  return { db, adapter, legacySystem };
};
