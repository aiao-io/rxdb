# SqliteRestoreInput

Defined in: [rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:49](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L49)

恢复一次需要的全部上下文，由 adapter 提供。

## Properties

### adapterName \{#adaptername\}

```ts
readonly adapterName: string;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:52](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L52)

---

### createClient \{#createclient\}

```ts
readonly createClient: () => Promise<SqliteClientLike>;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:55](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L55)

按 adapter 当前配置打开目标库的一个新连接。

#### Returns

`Promise`&lt;[`SqliteClientLike`](/api/rxio-adapter-sqlite-core/interfaces/SqliteClientLike.md)&gt;

---

### rxdb \{#rxdb\}

```ts
readonly rxdb: RxDB;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L51)

目标实例：会被 `init()`，但必须尚未连接。

---

### shadowTablesWritable \{#shadowtableswritable\}

```ts
readonly shadowTablesWritable: boolean;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:57](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L57)

目标能否写影子表；不能时含影子表的归档在写入目标之前被拒绝。

---

### storage \{#storage\}

```ts
readonly storage: SqliteSupportedBackupStorage;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:53](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L53)
