# SqliteRestoreOutcome

Defined in: [rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:62](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L62)

[restoreSqliteDatabase](/api/rx-adapter-sqlite-core/functions/restoreSqliteDatabase.md) 的结果。

## Properties

### client? \{#client\}

```ts
readonly client?: SqliteClientLike;
```

Defined in: [rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:65](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L65)

内存目标恢复出来的连接（变更事件已恢复采集），由 adapter 接管；持久化目标为空。

---

### result \{#result\}

```ts
readonly result: RxDBRestoreResult;
```

Defined in: [rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:63](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L63)
