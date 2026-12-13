# WATCH_TABLES

```ts
const WATCH_TABLES: Set<string>;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-client.utils.ts:78](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-client.utils.ts#L78)

触发实体事件派发的系统表集合。
仅这三张表的 update_hook 事件会被上抛为 AiaoRxChange / AiaoRxBranch / AiaoRxMigration 事件。
