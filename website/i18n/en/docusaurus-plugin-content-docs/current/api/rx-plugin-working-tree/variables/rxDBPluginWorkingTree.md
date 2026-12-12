# rxDBPluginWorkingTree

```ts
const rxDBPluginWorkingTree: Plugin<RxDBPluginWorkingTreeOptions>;
```

Defined in: [rx-plugin-working-tree/src/plugin.ts:368](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-working-tree/src/plugin.ts#L368)

RxDB 工作树插件工厂。

## Example

```ts
rxdb.use(rxDBPluginWorkingTree, {
  // 只读检出位的快照库：与主库同一种后端，按 db.config.dbName 给每个检出位单独的存储
  worktrees: `{ adapter: db => new RxDBAdapterPGlite(db, { store: 'memory' }) }`
});
```
