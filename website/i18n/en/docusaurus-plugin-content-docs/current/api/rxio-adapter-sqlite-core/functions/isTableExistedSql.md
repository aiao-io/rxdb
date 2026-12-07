# isTableExistedSql()

```ts
function isTableExistedSql(tableName): object;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.utils.ts:67](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-core.utils.ts#L67)

检查 sqlite 表是否存在

## Parameters

| Parameter   | Type     | Description |
| ----------- | -------- | ----------- |
| `tableName` | `string` | 表名        |

## Returns

`object`

参数化 SQL 语句和参数

### params

```ts
params: [string];
```

### sql

```ts
sql: string;
```
