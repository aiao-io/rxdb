# removeNotifyTriggerSQL()

```ts
function removeNotifyTriggerSQL(tableName): string;
```

Defined in: [rxio-adapter-pglite/src/table/notify\_function\_sql.ts:108](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/table/notify_function_sql.ts#L108)

移除表的 NOTIFY 触发器

## Parameters

| Parameter   | Type     | Description |
| ----------- | -------- | ----------- |
| `tableName` | `string` | 表名        |

## Returns

`string`

SQL 语句，删除触发器
