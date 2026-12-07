# generateNotifyTriggerSQL()

```ts
function generateNotifyTriggerSQL(tableName): string;
```

Defined in: [rxio-adapter-pglite/src/table/notify\_function\_sql.ts:73](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/table/notify_function_sql.ts#L73)

为指定表创建 NOTIFY 触发器

触发器会在 INSERT, UPDATE, DELETE 后触发
AFTER 触发器确保变更已提交

## Parameters

| Parameter   | Type     | Description                      |
| ----------- | -------- | -------------------------------- |
| `tableName` | `string` | 表名（例如 "public$RxDBChange"） |

## Returns

`string`

SQL 语句，创建触发器（包含表存在性检查）
