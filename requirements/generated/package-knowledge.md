# Aiao 包组合知识（v0.0.28）

事实摘要：`bf8902075c28e4a98fe2f45da5149d28137a9a35784ffa9100373403f6f85ec6`。本文件由事实源、manifest、插件源码与已验证样例生成。
安装清单只包含此发布标签树里的包；工作区新增能力见同目录 JSON 的 development 部分。
情景的插件组合与下方样例取自工作区源码（样例在 CI 中执行过），可能新于此发布标签。

## 包选型

每个 local / remote 槽位分别选一个 backend；插件可以组合，框架绑定按应用框架选择。
shared-impl 与 capability 不占后端槽位，tool 与 standalone 不要求 rxio 后端。

| 包 | 角色 | 槽位 | 宿主 | 框架 |
| --- | --- | --- | --- | --- |
| @aiao/code-editor | standalone |  | browser |  |
| @aiao/code-editor-angular | binding |  | browser | angular |
| @aiao/code-editor-react | binding |  | browser | react |
| @aiao/code-editor-vue | binding |  | browser | vue |
| @aiao/rxio | core |  | browser, node, electron, tauri, miniprogram |  |
| @aiao/rxio-adapter-electron | backend | local | electron |  |
| @aiao/rxio-adapter-encrypted | capability |  | browser, node, electron, tauri |  |
| @aiao/rxio-adapter-http | backend | remote | browser, node |  |
| @aiao/rxio-adapter-miniprogram | backend | local | miniprogram |  |
| @aiao/rxio-adapter-pglite | backend | local | browser, node |  |
| @aiao/rxio-adapter-sqlite | backend | local | browser |  |
| @aiao/rxio-adapter-sqlite-core | shared-impl |  | browser, node, electron, tauri, miniprogram |  |
| @aiao/rxio-adapter-sqlite-wasm | backend | local | browser |  |
| @aiao/rxio-adapter-sqliteai | backend | local | browser |  |
| @aiao/rxio-adapter-supabase | backend | remote | browser, node |  |
| @aiao/rxio-adapter-tauri | backend | local | tauri |  |
| @aiao/rxio-adapter-wa-sqlite | backend | local | browser |  |
| @aiao/rxio-angular | binding |  | browser | angular |
| @aiao/rxio-client-generator | tool |  | node |  |
| @aiao/rxio-devtools | tool |  | browser |  |
| @aiao/rxio-model | model |  | browser, node |  |
| @aiao/rxio-model-angular | binding |  | browser | angular |
| @aiao/rxio-model-react | binding |  | browser | react |
| @aiao/rxio-model-vue | binding |  | browser | vue |
| @aiao/rxio-plugin-graph | plugin |  | browser, node |  |
| @aiao/rxio-plugin-history | plugin |  | browser, node |  |
| @aiao/rxio-plugin-querycache | plugin |  | browser, node |  |
| @aiao/rxio-plugin-replay | plugin |  | browser, node |  |
| @aiao/rxio-plugin-replay-angular | binding |  | browser | angular |
| @aiao/rxio-plugin-replay-react | binding |  | browser | react |
| @aiao/rxio-plugin-replay-vue | binding |  | browser | vue |
| @aiao/rxio-plugin-search | plugin |  | browser, node |  |
| @aiao/rxio-plugin-search-angular | binding |  | browser | angular |
| @aiao/rxio-plugin-search-react | binding |  | browser | react |
| @aiao/rxio-plugin-search-vue | binding |  | browser | vue |
| @aiao/rxio-plugin-storage | plugin |  | browser, node |  |
| @aiao/rxio-plugin-sync | plugin |  | browser, node |  |
| @aiao/rxio-plugin-tree | plugin |  | browser, node |  |
| @aiao/rxio-plugin-tree-angular | binding |  | browser | angular |
| @aiao/rxio-plugin-tree-react | binding |  | browser | react |
| @aiao/rxio-plugin-tree-vue | binding |  | browser | vue |
| @aiao/rxio-plugin-working-tree | plugin |  | browser, node |  |
| @aiao/rxio-plugin-working-tree-angular | binding |  | browser | angular |
| @aiao/rxio-plugin-working-tree-react | binding |  | browser | react |
| @aiao/rxio-plugin-working-tree-vue | binding |  | browser | vue |
| @aiao/rxio-plugin-workspace | plugin |  | browser |  |
| @aiao/rxio-react | binding |  | browser | react |
| @aiao/rxio-taro | tool |  | node, miniprogram |  |
| @aiao/rxio-test | tool |  | browser, node |  |
| @aiao/rxio-vue | binding |  | browser | vue |
| @aiao/utils | standalone |  | browser, node, electron, tauri, miniprogram |  |

## 组合情景

### angular

必需包：@aiao/rxio、@aiao/rxio-adapter-wa-sqlite、@aiao/rxio-angular

插件（顺序不限）：无

槽位：{
  "local": "@aiao/rxio-adapter-wa-sqlite"
}

时序：use-before-connect

### react

必需包：@aiao/rxio、@aiao/rxio-adapter-wa-sqlite、@aiao/rxio-react

插件（顺序不限）：无

槽位：{
  "local": "@aiao/rxio-adapter-wa-sqlite"
}

时序：use-before-connect

### vue

必需包：@aiao/rxio、@aiao/rxio-adapter-wa-sqlite、@aiao/rxio-vue

插件（顺序不限）：无

槽位：{
  "local": "@aiao/rxio-adapter-wa-sqlite"
}

时序：use-before-connect

### 独立编辑器

必需包：@aiao/code-editor

插件（顺序不限）：无

槽位：{}

时序：无

### 图插件

必需包：@aiao/rxio、@aiao/rxio-adapter-wa-sqlite、@aiao/rxio-plugin-graph

插件（顺序不限）：rxDBPluginGraph

槽位：{
  "local": "@aiao/rxio-adapter-wa-sqlite"
}

时序：use-before-init

### HTTP QueryCache

必需包：@aiao/rxio、@aiao/rxio-adapter-http、@aiao/rxio-adapter-wa-sqlite、@aiao/rxio-plugin-history、@aiao/rxio-plugin-querycache、@aiao/rxio-plugin-sync

插件（顺序不限）：rxDBPluginHistory、rxDBPluginQueryCache、rxDBPluginSync

槽位：{
  "local": "@aiao/rxio-adapter-wa-sqlite",
  "remote": "@aiao/rxio-adapter-http"
}

时序：use-before-connect

### 纯本地

必需包：@aiao/rxio、@aiao/rxio-adapter-pglite

插件（顺序不限）：无

槽位：{
  "local": "@aiao/rxio-adapter-pglite"
}

时序：use-before-connect

### 双向同步

必需包：@aiao/rxio、@aiao/rxio-adapter-supabase、@aiao/rxio-adapter-wa-sqlite、@aiao/rxio-plugin-history、@aiao/rxio-plugin-sync

插件（顺序不限）：rxDBPluginHistory、rxDBPluginSync

槽位：{
  "local": "@aiao/rxio-adapter-wa-sqlite",
  "remote": "@aiao/rxio-adapter-supabase"
}

时序：use-before-connect

### 树插件

必需包：@aiao/rxio、@aiao/rxio-adapter-wa-sqlite、@aiao/rxio-plugin-tree

插件（顺序不限）：rxDBPluginTree

槽位：{
  "local": "@aiao/rxio-adapter-wa-sqlite"
}

时序：use-before-init

## Node 离线样例

在 ESM 项目中运行（`package.json` 设置 `"type": "module"`），使用下面的编译选项。
下方开发依赖包含 TypeScript、Node 与 PGlite 公共声明所需的 Emscripten 类型。执行 `tsc` 后用 `node` 运行输出文件。

```sh
pnpm add @aiao/rxio@^0.0.28 @aiao/rxio-adapter-pglite@^0.0.28 @aiao/rxio-plugin-history@^0.0.28
pnpm add -D typescript@~6.0.3 @types/node@^26.6.11 @types/emscripten@^1.41.6
```

```json
{
  "experimentalDecorators": true,
  "module": "NodeNext",
  "moduleResolution": "NodeNext",
  "skipLibCheck": false,
  "strict": true,
  "target": "ES2022",
  "types": [
    "node",
    "emscripten"
  ]
}
```

```ts
import { Entity, EntityBase, PropertyType, RxDB, SyncType } from '@aiao/rxio';
import { RxDBAdapterPGlite } from '@aiao/rxio-adapter-pglite';
import { rxDBPluginHistory } from '@aiao/rxio-plugin-history';
import assert from 'node:assert/strict';

@Entity({
  name: 'AiNote',
  namespace: 'ai_example',
  tableName: 'notes',
  log: false,
  properties: [{ name: 'label', type: PropertyType.string, required: true }]
})
export class Note extends EntityBase {
  label!: string;
}

const database = new RxDB({
  dbName: 'aiao-ai-local',
  context: { userId: 'ai-example' },
  entities: [Note],
  sync: { local: { adapter: 'pglite' }, type: SyncType.None }
});

database.use(rxDBPluginHistory);
database.adapter('pglite', async db => new RxDBAdapterPGlite(db, { store: 'memory' }));

try {
  const adapter = await database.connect('pglite');
  assert.ok(adapter instanceof RxDBAdapterPGlite);
  await adapter.transaction(async executor => {
    const repository = executor.getRepository(Note);
    const draft = database.entityManager.instantiate(Note);
    draft.label = 'created';
    const created = await repository.create(draft);
    const query = { where: { combinator: 'and' as const, rules: [] } };
    const rows = await repository.find(query);
    assert.equal(rows.length, 1);
    assert.equal(rows[0]?.label, 'created');
    await repository.update(created, { label: 'updated' });
    assert.equal((await repository.find(query))[0]?.label, 'updated');
    await repository.remove(created);
    assert.equal((await repository.find(query)).length, 0);
  });
  console.log('✅ 离线样例：初始化、CRUD 与事务执行器全部通过');
} finally {
  await database.disconnectAll();
}
```
