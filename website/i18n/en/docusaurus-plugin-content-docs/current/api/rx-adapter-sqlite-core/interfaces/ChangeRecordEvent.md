# ChangeRecordEvent

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-client.utils.ts:8](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-client.utils.ts#L8)

SQLite update_hook 派发的单行变更事件载荷。
由各后端 SqliteClient 收集后批量分发给 AiaoRx 上层。

## Properties

### dbName \{#dbname\}

```ts
dbName: string;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-client.utils.ts:10](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-client.utils.ts#L10)

---

### rowId \{#rowid\}

```ts
rowId: bigint;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-client.utils.ts:12](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-client.utils.ts#L12)

---

### tableName \{#tablename\}

```ts
tableName: string;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-client.utils.ts:11](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-client.utils.ts#L11)

---

### type \{#type\}

```ts
type: SQLiteChangeType;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-client.utils.ts:9](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-client.utils.ts#L9)
