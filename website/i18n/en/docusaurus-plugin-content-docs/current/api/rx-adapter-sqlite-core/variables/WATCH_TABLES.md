# WATCH_TABLES

```ts
const WATCH_TABLES: Set<string>;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-client.utils.ts:78](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/sqlite-client.utils.ts#L78)

触发实体事件派发的系统表集合。
仅这三张表的 update_hook 事件会被上抛为 RxDBChange / RxDBBranch / RxDBMigration 事件。
