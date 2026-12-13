# update_sql()

```ts
function update_sql<T>(metadata, tableSet, entityOrEntities, patch, context?): Promise<GenerateSqlResult>;
```

Defined in: [rx-adapter-sqlite-core/src/entity/update\_sql.ts:14](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/entity/update_sql.ts#L14)

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter          | Type                                                                    |
| ------------------ | ----------------------------------------------------------------------- |
| `metadata`         | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)              |
| `tableSet`         | [`WorktreeTableSet`](/api/rx/classes/WorktreeTableSet.md)               |
| `entityOrEntities` | `InstanceType`&lt;`T`&gt; \| `InstanceType`&lt;`T`&gt;[]                |
| `patch`            | `Partial`&lt;`InstanceType`&lt;`T`&gt;&gt;                              |
| `context?`         | [`IMutationContext`](/api/rx/interfaces/IMutationContext.md) & `object` |

## Returns

`Promise`&lt;[`GenerateSqlResult`](/api/rx-adapter-sqlite-core/interfaces/GenerateSqlResult.md)&gt;
