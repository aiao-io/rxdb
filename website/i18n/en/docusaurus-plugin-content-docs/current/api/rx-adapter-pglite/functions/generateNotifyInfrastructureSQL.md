# generateNotifyInfrastructureSQL()

```ts
function generateNotifyInfrastructureSQL(watchTables?): string;
```

Defined in: [rx-adapter-pglite/src/table/notify\_function\_sql.ts:125](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-pglite/src/table/notify_function_sql.ts#L125)

生成完整的 NOTIFY 基础设施 SQL

包括：

1. 创建 notify_change() 函数
2. 为监控表创建触发器

## Parameters

| Parameter      | Type       | Description                                              |
| -------------- | ---------- | -------------------------------------------------------- |
| `watchTables?` | `string`[] | 需要监控的表名数组（不含 schema 前缀，如 'rxdb_change'） |

## Returns

`string`

完整的 SQL 语句
