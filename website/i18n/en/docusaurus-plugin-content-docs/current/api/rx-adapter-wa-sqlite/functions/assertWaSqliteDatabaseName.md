# assertWaSqliteDatabaseName()

```ts
function assertWaSqliteDatabaseName(dbName): void;
```

Defined in: [packages/rx-adapter-wa-sqlite/src/SqliteClient.ts:96](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/SqliteClient.ts#L96)

在加载浏览器 VFS 前校验数据库名。

## Parameters

| Parameter | Type     | Description  |
| --------- | -------- | ------------ |
| `dbName`  | `string` | 适配器的库名 |

## Returns

`void`

## Throws

[AiaoRxAdapterSqliteError](/api/rx-adapter-wa-sqlite/classes/AiaoRxAdapterSqliteError.md) UTF-8 字节数超过 [WA\_SQLITE\_MAX\_DATABASE\_NAME\_BYTES](/api/rx-adapter-wa-sqlite/variables/WA_SQLITE_MAX_DATABASE_NAME_BYTES.md)，
或名字会与别的名字落到同一个 VFS 文件（`tenant alice` / `tenant%20alice`、`a?x` / `a?y` 这类）
