# SqliteRestoreInput

Defined in: [rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:50](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L50)

恢复一次需要的全部上下文，由 adapter 提供。

## Properties

### adapterName \{#adaptername\}

```ts
readonly adapterName: string;
```

Defined in: [rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:53](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L53)

---

### createClient \{#createclient\}

```ts
readonly createClient: () => Promise<SqliteClientLike>;
```

Defined in: [rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:56](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L56)

按 adapter 当前配置打开目标库的一个新连接。

#### Returns

`Promise`&lt;[`SqliteClientLike`](/api/rx-adapter-sqlite-core/interfaces/SqliteClientLike.md)&gt;

---

### rxdb \{#rxdb\}

```ts
readonly rxdb: RxDB;
```

Defined in: [rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:52](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L52)

目标实例：会被 `init()`，但必须尚未连接。

---

### shadowTablesWritable \{#shadowtableswritable\}

```ts
readonly shadowTablesWritable: boolean;
```

Defined in: [rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:58](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L58)

目标能否写影子表；不能时含影子表的归档在写入目标之前被拒绝。

---

### storage \{#storage\}

```ts
readonly storage: SqliteSupportedBackupStorage;
```

Defined in: [rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:54](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L54)
