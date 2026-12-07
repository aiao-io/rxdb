import { getEntityMetadata, RxDB, SyncType } from '@aiao/rxio';
import { RxDBAdapterSqliteai, type SqliteaiOptions } from '@aiao/rxio-adapter-sqliteai';
import { getDevToolsConnector } from '@aiao/rxio-devtools';
import { rxDBPluginGraph } from '@aiao/rxio-plugin-graph';
import { rxDBPluginHistory } from '@aiao/rxio-plugin-history';
import { rxDBPluginStorage } from '@aiao/rxio-plugin-storage';
import { rxDBPluginTree } from '@aiao/rxio-plugin-tree';
import { rxDBPluginWorkspace } from '@aiao/rxio-plugin-workspace';
import { ENTITIES } from '@aiao/rxio-test/entities';
import { ENTITIES as shop_entities } from '@aiao/rxio-test/shop';
import { checkOPFSAvailable } from '@aiao/utils';
import { APP_BASE_HREF, isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';

let rxdb: RxDB | null | undefined;

export default () => {
  const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  if (!isBrowser) throw new Error('rxio setup requires a browser platform');

  const baseHref = inject(APP_BASE_HREF);

  if (rxdb) return rxdb;
  rxdb = new RxDB({
    dbName: 'test_sqliteai_10',
    context: { userId: 'userId' },
    entities: [...ENTITIES, ...shop_entities],
    sync: {
      local: {
        adapter: 'sqliteai'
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
    .adapter('sqliteai', async db => {
      let options: SqliteaiOptions = {
        wasmPath: `${baseHref}sqliteai/sqlite3.wasm`,
        opfsProxyPath: `${baseHref}sqliteai/sqlite3-opfs-async-proxy.js`
      };

      if (await checkOPFSAvailable()) {
        options = {
          ...options,
          opfs: true,
          worker: true,
          workerInstance: new Worker(new URL('./sqliteai.worker', import.meta.url), {
            type: 'module',
            name: 'rxdb-sqliteai-worker'
          })
        };
      }

      return new RxDBAdapterSqliteai(db, options);
    });

  rxdb.init();

  const devtools = getDevToolsConnector();
  devtools.init(rxdb, getEntityMetadata);

  return rxdb;
};
