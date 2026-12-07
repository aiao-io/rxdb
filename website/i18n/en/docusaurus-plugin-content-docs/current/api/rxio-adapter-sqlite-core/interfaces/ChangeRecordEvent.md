# ChangeRecordEvent

Defined in: [rxio-adapter-sqlite-core/src/sqlite-client.utils.ts:8](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-client.utils.ts#L8)

SQLite update_hook 派发的单行变更事件载荷。
由各后端 SqliteClient 收集后批量分发给 RxDB 上层。

## Properties

### dbName \{#dbname\}

```ts
dbName: string;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-client.utils.ts:10](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-client.utils.ts#L10)

---

### rowId \{#rowid\}

```ts
rowId: bigint;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-client.utils.ts:12](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-client.utils.ts#L12)

---

### tableName \{#tablename\}

```ts
tableName: string;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-client.utils.ts:11](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-client.utils.ts#L11)

---

### type \{#type\}

```ts
type: SQLiteChangeType;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-client.utils.ts:9](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-client.utils.ts#L9)
