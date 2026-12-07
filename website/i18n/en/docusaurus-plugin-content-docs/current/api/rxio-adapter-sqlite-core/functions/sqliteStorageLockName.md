# sqliteStorageLockName()

```ts
function sqliteStorageLockName(storageKey): string;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts:78](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts#L78)

保护同一份 SQLite 持久化库的锁名。

## Parameters

| Parameter    | Type     | Description                                                                                              |
| ------------ | -------- | -------------------------------------------------------------------------------------------------------- |
| `storageKey` | `string` | [SqliteBackupStorage](/api/rxio-adapter-sqlite-core/type-aliases/SqliteBackupStorage.md) 的 `storageKey` |

## Returns

`string`

锁名
