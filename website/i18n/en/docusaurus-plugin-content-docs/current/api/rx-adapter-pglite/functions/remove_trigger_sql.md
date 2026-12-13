# remove_trigger_sql()

```ts
function remove_trigger_sql(entityMetadata, tableSet): string;
```

Defined in: [packages/rx-adapter-pglite/src/table/remove\_trigger\_sql.ts:25](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/table/remove_trigger_sql.ts#L25)

生成删除单个实体触发器的 SQL

为指定实体生成删除触发器和触发器函数的 SQL 语句

## Parameters

| Parameter        | Type                                                       | Description |
| ---------------- | ---------------------------------------------------------- | ----------- |
| `entityMetadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) | 实体元数据  |
| `tableSet`       | [`WorktreeTableSet`](/api/rx/classes/WorktreeTableSet.md)  | -           |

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
