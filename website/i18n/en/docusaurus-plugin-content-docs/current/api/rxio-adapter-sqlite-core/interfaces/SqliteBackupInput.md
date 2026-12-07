# SqliteBackupInput

Defined in: [rxio-adapter-sqlite-core/src/backup/sqlite-backup.ts:54](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/backup/sqlite-backup.ts#L54)

备份一次需要的全部上下文。

## Properties

### adapterName \{#adaptername\}

```ts
readonly adapterName: string;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/sqlite-backup.ts:56](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/backup/sqlite-backup.ts#L56)

---

### client \{#client\}

```ts
readonly client: SqliteBackupExecutor;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/sqlite-backup.ts:57](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/backup/sqlite-backup.ts#L57)

---

### queue \{#queue\}

```ts
readonly queue: AsyncQueueExecutor;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/sqlite-backup.ts:59](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/backup/sqlite-backup.ts#L59)

---

### rxdb \{#rxdb\}

```ts
readonly rxdb: RxDB;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/sqlite-backup.ts:55](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/backup/sqlite-backup.ts#L55)

---

### shadowTablesWritable \{#shadowtableswritable\}

```ts
readonly shadowTablesWritable: boolean;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/sqlite-backup.ts:61](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/backup/sqlite-backup.ts#L61)

同一 adapter 恢复时能否写影子表；不能时含影子表的库在写出任何字节前被拒绝。

---

### storage \{#storage\}

```ts
readonly storage: SqliteSupportedBackupStorage;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/sqlite-backup.ts:58](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/backup/sqlite-backup.ts#L58)
