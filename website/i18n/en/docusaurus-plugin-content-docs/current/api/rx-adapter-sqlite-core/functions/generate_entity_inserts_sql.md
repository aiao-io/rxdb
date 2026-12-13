# generate_entity_inserts_sql()

```ts
function generate_entity_inserts_sql<T>(
  metadata,
  tableSet,
  entities,
  context?,
  encryption?,
  options?
): Promise<{
  params: SQLiteCompatibleType[];
  sql: string;
}>;
```

Defined in: [packages/rx-adapter-sqlite-core/src/entity/inserts\_sql.ts:36](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/entity/inserts_sql.ts#L36)

生成批量创建实体的参数化 SQL

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter     | Type                                                                               |
| ------------- | ---------------------------------------------------------------------------------- |
| `metadata`    | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                         |
| `tableSet`    | [`WorktreeTableSet`](/api/rx/classes/WorktreeTableSet.md)                          |
| `entities`    | `InstanceType`&lt;`T`&gt;[]                                                        |
| `context?`    | [`AiaoRxContext`](/api/rx/interfaces/AiaoRxContext.md)                             |
| `encryption?` | [`EncryptionContext`](/api/rx-adapter-sqlite-core/interfaces/EncryptionContext.md) |
| `options?`    | [`InsertsSqlOptions`](/api/rx-adapter-sqlite-core/interfaces/InsertsSqlOptions.md) |

## Returns

`Promise`&lt;\{
`params`: [`SQLiteCompatibleType`](/api/rx-adapter-sqlite-core/type-aliases/SQLiteCompatibleType.md)[];
`sql`: `string`;
\}&gt;
