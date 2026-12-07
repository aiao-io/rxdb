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

Defined in: [rxio-adapter-sqlite-core/src/entity/inserts\_sql.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/entity/inserts_sql.ts#L36)

生成批量创建实体的参数化 SQL

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter     | Type                                                                                 |
| ------------- | ------------------------------------------------------------------------------------ |
| `metadata`    | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                         |
| `tableSet`    | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)                          |
| `entities`    | `InstanceType`&lt;`T`&gt;[]                                                          |
| `context?`    | [`RxDBContext`](/api/rxio/interfaces/RxDBContext.md)                                 |
| `encryption?` | [`EncryptionContext`](/api/rxio-adapter-sqlite-core/interfaces/EncryptionContext.md) |
| `options?`    | [`InsertsSqlOptions`](/api/rxio-adapter-sqlite-core/interfaces/InsertsSqlOptions.md) |

## Returns

`Promise`&lt;\{
`params`: [`SQLiteCompatibleType`](/api/rxio-adapter-sqlite-core/type-aliases/SQLiteCompatibleType.md)[];
`sql`: `string`;
\}&gt;
