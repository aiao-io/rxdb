# UpdateHookCallback

```ts
type UpdateHookCallback = (type, dbName, tableName, rowId) => void;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-backend.interface.ts:32](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-backend.interface.ts#L32)

SQLite update_hook 通知回调

## Parameters

| Parameter   | Type                                                                               |
| ----------- | ---------------------------------------------------------------------------------- |
| `type`      | [`SQLiteChangeType`](/api/rx-adapter-sqlite-core/enumerations/SQLiteChangeType.md) |
| `dbName`    | `string`                                                                           |
| `tableName` | `string`                                                                           |
| `rowId`     | `bigint`                                                                           |

## Returns

`void`
