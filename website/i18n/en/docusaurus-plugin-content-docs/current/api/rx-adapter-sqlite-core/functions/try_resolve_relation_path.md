# try_resolve_relation_path()

```ts
function try_resolve_relation_path(adapter, entityMetadata, parts, cut): object;
```

Defined in: [rx-adapter-sqlite-core/src/query/join\_sql.ts:56](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/query/join_sql.ts#L56)

## Parameters

| Parameter        | Type                                                                                    |
| ---------------- | --------------------------------------------------------------------------------------- |
| `adapter`        | [`RxDBAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `entityMetadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                              |
| `parts`          | `string`[]                                                                              |
| `cut`            | `number`                                                                                |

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
