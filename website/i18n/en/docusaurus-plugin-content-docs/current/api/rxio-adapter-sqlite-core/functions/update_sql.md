# update_sql()

```ts
function update_sql<T>(metadata, tableSet, entityOrEntities, patch, context?): Promise<GenerateSqlResult>;
```

Defined in: [rxio-adapter-sqlite-core/src/entity/update\_sql.ts:14](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/entity/update_sql.ts#L14)

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter          | Type                                                                      |
| ------------------ | ------------------------------------------------------------------------- |
| `metadata`         | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)              |
| `tableSet`         | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)               |
| `entityOrEntities` | `InstanceType`&lt;`T`&gt; \| `InstanceType`&lt;`T`&gt;[]                  |
| `patch`            | `Partial`&lt;`InstanceType`&lt;`T`&gt;&gt;                                |
| `context?`         | [`IMutationContext`](/api/rxio/interfaces/IMutationContext.md) & `object` |

## Returns

`Promise`&lt;[`GenerateSqlResult`](/api/rxio-adapter-sqlite-core/interfaces/GenerateSqlResult.md)&gt;
