# UpdateHookCallback

```ts
type UpdateHookCallback = (type, dbName, tableName, rowId) => void;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-backend.interface.ts:32](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-backend.interface.ts#L32)

SQLite update_hook 通知回调

## Parameters

| Parameter   | Type                                                                                 |
| ----------- | ------------------------------------------------------------------------------------ |
| `type`      | [`SQLiteChangeType`](/api/rxio-adapter-sqlite-core/enumerations/SQLiteChangeType.md) |
| `dbName`    | `string`                                                                             |
| `tableName` | `string`                                                                             |
| `rowId`     | `bigint`                                                                             |

## Returns

`void`
