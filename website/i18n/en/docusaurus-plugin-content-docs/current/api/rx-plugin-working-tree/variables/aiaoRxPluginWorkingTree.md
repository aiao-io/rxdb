# aiaoRxPluginWorkingTree

```ts
const aiaoRxPluginWorkingTree: Plugin<AiaoRxPluginWorkingTreeOptions>;
```

Defined in: [packages/rx-plugin-working-tree/src/plugin.ts:368](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-working-tree/src/plugin.ts#L368)

AiaoRx 工作树插件工厂。

## Example

```ts
rx.use(aiaoRxPluginWorkingTree, {
  // 只读检出位的快照库：与主库同一种后端，按 db.config.dbName 给每个检出位单独的存储
  worktrees: `{ adapter: db => new AiaoRxAdapterPGlite(db, { store: 'memory' }) }`
});
```
