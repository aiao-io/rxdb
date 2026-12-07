import { getEntityMetadata, RxDB, SyncType } from '@aiao/rxio';
import { RxDBAdapterWaSqlite, WaSqliteOptions } from '@aiao/rxio-adapter-wa-sqlite';
import { getDevToolsConnector } from '@aiao/rxio-devtools';
import { rxDBPluginGraph } from '@aiao/rxio-plugin-graph';
import { rxDBPluginHistory } from '@aiao/rxio-plugin-history';
import { rxDBPluginStorage } from '@aiao/rxio-plugin-storage';
import { rxDBPluginTree } from '@aiao/rxio-plugin-tree';
import { rxDBPluginWorkspace } from '@aiao/rxio-plugin-workspace';
import { getE2eDbName } from '@aiao/rxio-test';
import { EncryptedUser } from '@aiao/rxio-test/encrypted';
import { ENTITIES } from '@aiao/rxio-test/entities';
import { ENTITIES as shop_entities } from '@aiao/rxio-test/shop';
import { checkOPFSAvailable } from '@aiao/utils';
import waSqliteAsync from 'wa-sqlite/dist/wa-sqlite-async.wasm?url';
import waSqlite from 'wa-sqlite/dist/wa-sqlite.wasm?url';

let rxdb: RxDB | null | undefined;
const DEFAULT_DB_NAME = 'test_6';

export default () => {
  if (rxdb) return rxdb;
  const dbName = getE2eDbName(DEFAULT_DB_NAME);
  rxdb = new RxDB({
    dbName,
    context: { userId: 'userId' },
    entities: [...ENTITIES, ...shop_entities, EncryptedUser],
    sync: {
      local: {
        adapter: 'wa-sqlite'
      },
      type: SyncType.None
    }
  });
  rxdb
    .use(rxDBPluginGraph)
    .use(rxDBPluginHistory)
    .use(rxDBPluginStorage)
    .use(rxDBPluginTree)
    .use(rxDBPluginWorkspace)
    .adapter('wa-sqlite', async db => {
      let options: WaSqliteOptions;
      const available = await checkOPFSAvailable();
      if (available) {
        options = {
          vfs: 'OPFSCoopSyncVFS',
          // OPFSCoopSyncVFS 同时支持 sync 与 async，适配器无从猜测；wasmPath 指向的是
          // 同步产物 wa-sqlite.wasm，必须显式声明 sync 模式，否则会加载 asyncify glue 配同步 wasm。
          async: false,
          worker: true,
          workerInstance: new Worker(new URL('./wa-sqlite.worker', import.meta.url), {
            type: 'module',
            name: 'rxio-wa-sqlite-worker'
          }),
          workerOwnership: 'client',
          wasmPath: waSqlite
        };
      } else {
        options = {
          vfs: 'IDBBatchAtomicVFS',
          sharedWorker: true,
          sharedWorkerInstance: new SharedWorker(new URL('./wa-sqlite-shared.worker', import.meta.url), {
            type: 'module',
            name: `rxio-wa-sqlite-shared-worker-${dbName}`
          }),
          workerOwnership: 'client',
          wasmPath: waSqliteAsync
        };
      }
      return new RxDBAdapterWaSqlite(db, options);
    });

  rxdb.init();

  const devtools = getDevToolsConnector();
  devtools.init(rxdb, getEntityMetadata);

  return rxdb;
};
