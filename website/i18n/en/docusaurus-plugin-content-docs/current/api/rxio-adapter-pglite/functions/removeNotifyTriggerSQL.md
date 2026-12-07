# removeNotifyTriggerSQL()

```ts
function removeNotifyTriggerSQL(tableName): string;
```

Defined in: [rxio-adapter-pglite/src/table/notify\_function\_sql.ts:108](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/table/notify_function_sql.ts#L108)

移除表的 NOTIFY 触发器

## Parameters

| Parameter   | Type     | Description |
| ----------- | -------- | ----------- |
| `tableName` | `string` | 表名        |

## Returns

`string`

SQL 语句，删除触发器
