# sqliteStorageLockName()

```ts
function sqliteStorageLockName(storageKey): string;
```

Defined in: [rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts:80](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts#L80)

保护同一份 SQLite 持久化库的锁名。

## Parameters

| Parameter    | Type     | Description                                                                                            |
| ------------ | -------- | ------------------------------------------------------------------------------------------------------ |
| `storageKey` | `string` | [SqliteBackupStorage](/api/rx-adapter-sqlite-core/type-aliases/SqliteBackupStorage.md) 的 `storageKey` |

## Returns

`string`

锁名
