# try_resolve_relation_path()

```ts
function try_resolve_relation_path(adapter, entityMetadata, parts, cut): object;
```

Defined in: [packages/rx-adapter-sqlite-core/src/query/join\_sql.ts:56](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/query/join_sql.ts#L56)

## Parameters

| Parameter        | Type                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------- |
| `adapter`        | [`AiaoRxAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/AiaoRxAdapterSqliteBase.md) |
| `entityMetadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                                  |
| `parts`          | `string`[]                                                                                  |
| `cut`            | `number`                                                                                    |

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
