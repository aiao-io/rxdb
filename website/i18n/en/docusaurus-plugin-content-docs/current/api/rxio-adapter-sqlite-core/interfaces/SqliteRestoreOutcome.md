# SqliteRestoreOutcome

Defined in: [rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:61](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L61)

[restoreSqliteDatabase](/api/rxio-adapter-sqlite-core/functions/restoreSqliteDatabase.md) 的结果。

## Properties

### client? \{#client\}

```ts
readonly client?: SqliteClientLike;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:64](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L64)

内存目标恢复出来的连接（变更事件已恢复采集），由 adapter 接管；持久化目标为空。

---

### result \{#result\}

```ts
readonly result: RxDBRestoreResult;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:62](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L62)
