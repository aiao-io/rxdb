import { AiaoRx, SyncType } from '@aiao/rx';
import { aiaoRxPluginTree } from '@aiao/rx-plugin-tree';
import {
  AgentBranch,
  AgentConversation,
  ChatMessage,
  ChatSession,
  DesignEntity,
  DesignIndex,
  DesignProperty,
  DesignRelation,
  ModelDesign
} from './model-designer/models/index.js';

/** 创建并连接设计器的持久化本地数据库。 */
export async function createDesignerDatabase(): Promise<AiaoRx> {
  const [{ AiaoRxAdapterSqlite }, { aiaoRxPluginHistory }] = await Promise.all([
    import('@aiao/rx-adapter-sqlite-wasm'),
    import('@aiao/rx-plugin-history')
  ]);
  const database = new AiaoRx({
    dbName: 'aiao-model-design',
    context: { userId: 'local-designer' },
    entities: [
      ModelDesign,
      DesignEntity,
      DesignProperty,
      DesignRelation,
      DesignIndex,
      ChatSession,
      ChatMessage,
      AgentConversation,
      AgentBranch
    ],
    sync: { type: SyncType.None, local: { adapter: 'sqlite-wasm' } }
  });
  database
    .use(aiaoRxPluginHistory)
    .use(aiaoRxPluginTree)
    .adapter(
      'sqlite-wasm',
      db => new AiaoRxAdapterSqlite(db, { vfs: 'idb', wasmUrl: '/sqlite-wasm/wa-sqlite-async.wasm' })
    );
  database.init();
  await database.connect('sqlite-wasm');
  return database;
}
