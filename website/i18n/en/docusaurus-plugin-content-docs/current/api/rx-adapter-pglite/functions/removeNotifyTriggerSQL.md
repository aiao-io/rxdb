# removeNotifyTriggerSQL()

```ts
function removeNotifyTriggerSQL(tableName): string;
```

Defined in: [packages/rx-adapter-pglite/src/table/notify\_function\_sql.ts:108](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/table/notify_function_sql.ts#L108)

移除表的 NOTIFY 触发器

## Parameters

| Parameter   | Type     | Description |
| ----------- | -------- | ----------- |
| `tableName` | `string` | 表名        |

## Returns

`string`

SQL 语句，删除触发器
