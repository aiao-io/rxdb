# isTableExistedSql()

```ts
function isTableExistedSql(tableName): object;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-core.utils.ts:69](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L69)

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
