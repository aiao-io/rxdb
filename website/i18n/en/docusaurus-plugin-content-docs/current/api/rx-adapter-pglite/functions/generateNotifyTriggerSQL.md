# generateNotifyTriggerSQL()

```ts
function generateNotifyTriggerSQL(tableName): string;
```

Defined in: [packages/rx-adapter-pglite/src/table/notify\_function\_sql.ts:73](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/table/notify_function_sql.ts#L73)

为指定表创建 NOTIFY 触发器

触发器会在 INSERT, UPDATE, DELETE 后触发
AFTER 触发器确保变更已提交

## Parameters

| Parameter   | Type     | Description                        |
| ----------- | -------- | ---------------------------------- |
| `tableName` | `string` | 表名（例如 "public$AiaoRxChange"） |

## Returns

`string`

SQL 语句，创建触发器（包含表存在性检查）
