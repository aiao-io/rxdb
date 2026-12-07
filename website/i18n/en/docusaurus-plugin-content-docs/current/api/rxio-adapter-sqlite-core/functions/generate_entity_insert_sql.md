# generate_entity_insert_sql()

```ts
function generate_entity_insert_sql<T>(metadata, tableSet, entity, context?): Promise<GenerateSqlResult>;
```

Defined in: [rxio-adapter-sqlite-core/src/entity/insert\_sql.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/entity/insert_sql.ts#L59)

生成创建实体的 sql 语句

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter  | Type                                                                               |
| ---------- | ---------------------------------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                       |
| `tableSet` | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)                        |
| `entity`   | `InstanceType`&lt;`T`&gt;                                                          |
| `context?` | [`InsertSqlOptions`](/api/rxio-adapter-sqlite-core/interfaces/InsertSqlOptions.md) |

## Returns

`Promise`&lt;[`GenerateSqlResult`](/api/rxio-adapter-sqlite-core/interfaces/GenerateSqlResult.md)&gt;
