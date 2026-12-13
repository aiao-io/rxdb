# UpdateHookCallback

```ts
type UpdateHookCallback = (type, dbName, tableName, rowId) => void;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-backend.interface.ts:32](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/sqlite-backend.interface.ts#L32)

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
