# rxDBPluginWorkingTree

```ts
const rxDBPluginWorkingTree: Plugin<RxDBPluginWorkingTreeOptions>;
```

Defined in: [rxio-plugin-working-tree/src/plugin.ts:368](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/plugin.ts#L368)

RxDB 工作树插件工厂。

## Example

```ts
rxdb.use(rxDBPluginWorkingTree, {
  // 只读检出位的快照库：与主库同一种后端，按 db.config.dbName 给每个检出位单独的存储
  worktrees: `{ adapter: db => new RxDBAdapterPGlite(db, { store: 'memory' }) }`
});
```
