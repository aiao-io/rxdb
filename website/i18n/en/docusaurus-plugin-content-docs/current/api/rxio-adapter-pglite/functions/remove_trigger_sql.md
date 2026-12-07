# remove_trigger_sql()

```ts
function remove_trigger_sql(entityMetadata, tableSet): string;
```

Defined in: [rxio-adapter-pglite/src/table/remove\_trigger\_sql.ts:25](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/table/remove_trigger_sql.ts#L25)

生成删除单个实体触发器的 SQL

为指定实体生成删除触发器和触发器函数的 SQL 语句

## Parameters

| Parameter        | Type                                                         | Description |
| ---------------- | ------------------------------------------------------------ | ----------- |
| `entityMetadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | 实体元数据  |
| `tableSet`       | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)  | -           |

## Returns

`string`

删除触发器的 SQL 语句(包含 DROP TRIGGER 和 DROP FUNCTION)

## Example

```typescript
const metadata = getEntityMetadata(Todo);
const sql = remove_trigger_sql(metadata);
// 返回:
// DROP TRIGGER IF EXISTS "todos_change_trigger" ON "public"."todos"
// ---STATEMENT_SEPARATOR---
// DROP FUNCTION IF EXISTS "public"."todos_change_trigger_fn"() CASCADE
```
