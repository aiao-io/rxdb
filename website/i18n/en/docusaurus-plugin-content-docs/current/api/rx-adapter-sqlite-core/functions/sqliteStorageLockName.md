# sqliteStorageLockName()

```ts
function sqliteStorageLockName(storageKey): string;
```

Defined in: [packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts:80](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts#L80)

保护同一份 SQLite 持久化库的锁名。

## Parameters

| Parameter    | Type     | Description                                                                                            |
| ------------ | -------- | ------------------------------------------------------------------------------------------------------ |
| `storageKey` | `string` | [SqliteBackupStorage](/api/rx-adapter-sqlite-core/type-aliases/SqliteBackupStorage.md) 的 `storageKey` |

## Returns

`string`

锁名
