# UpdateHookCallback

```ts
type UpdateHookCallback = (type, dbName, tableName, rowId) => void;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-backend.interface.ts:32](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/sqlite-backend.interface.ts#L32)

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
