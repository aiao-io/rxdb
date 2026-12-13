# SqliteBackupInput

Defined in: [packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.ts:60](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.ts#L60)

备份一次需要的全部上下文。

## Properties

### adapterName \{#adaptername\}

```ts
readonly adapterName: string;
```

Defined in: [packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.ts:62](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.ts#L62)

---

### client \{#client\}

```ts
readonly client: SqliteBackupExecutor;
```

Defined in: [packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.ts:63](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.ts#L63)

---

### queue \{#queue\}

```ts
readonly queue: AsyncQueueExecutor;
```

Defined in: [packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.ts:65](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.ts#L65)

---

### rx \{#rx\}

```ts
readonly rx: AiaoRx;
```

Defined in: [packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.ts:61](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.ts#L61)

---

### shadowTablesWritable \{#shadowtableswritable\}

```ts
readonly shadowTablesWritable: boolean;
```

Defined in: [packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.ts:67](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.ts#L67)

同一 adapter 恢复时能否写影子表；不能时含影子表的库在写出任何字节前被拒绝。

---

### storage \{#storage\}

```ts
readonly storage: SqliteSupportedBackupStorage;
```

Defined in: [packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.ts:64](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.ts#L64)
