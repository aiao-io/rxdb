# try_resolve_relation_path()

```ts
function try_resolve_relation_path(adapter, entityMetadata, parts, cut): object;
```

Defined in: [rxio-adapter-sqlite-core/src/query/join\_sql.ts:56](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/query/join_sql.ts#L56)

## Parameters

| Parameter        | Type                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `adapter`        | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `entityMetadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                              |
| `parts`          | `string`[]                                                                                |
| `cut`            | `number`                                                                                  |

## Returns

`object`

### metaWalker?

```ts
metaWalker?: Readonly<EntityMetadataType>;
```

### relPairs

```ts
relPairs: RelationPair[];
```
