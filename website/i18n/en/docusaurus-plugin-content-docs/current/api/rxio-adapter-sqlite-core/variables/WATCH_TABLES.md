# WATCH_TABLES

```ts
const WATCH_TABLES: Set<string>;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-client.utils.ts:78](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-client.utils.ts#L78)

触发实体事件派发的系统表集合。
仅这三张表的 update_hook 事件会被上抛为 RxDBChange / RxDBBranch / RxDBMigration 事件。
