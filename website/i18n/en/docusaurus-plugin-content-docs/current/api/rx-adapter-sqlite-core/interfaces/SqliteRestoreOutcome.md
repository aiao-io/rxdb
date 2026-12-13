# SqliteRestoreOutcome

Defined in: [packages/rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:64](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L64)

[restoreSqliteDatabase](/api/rx-adapter-sqlite-core/functions/restoreSqliteDatabase.md) 的结果。

## Properties

### client? \{#client\}

```ts
readonly client?: SqliteClientLike;
```

Defined in: [packages/rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:67](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L67)

内存目标恢复出来的连接（变更事件已恢复采集），由 adapter 接管；持久化目标为空。

---

### result \{#result\}

```ts
readonly result: AiaoRxRestoreResult;
```

Defined in: [packages/rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:65](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L65)
