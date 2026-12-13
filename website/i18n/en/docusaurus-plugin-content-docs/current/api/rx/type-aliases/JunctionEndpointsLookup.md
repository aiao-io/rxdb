# JunctionEndpointsLookup

```ts
type JunctionEndpointsLookup = (metadata) => readonly EntityMetadata[] | undefined;
```

Defined in: [packages/rx/src/sync-contract/entity-sync-resolver.ts:70](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/entity-sync-resolver.ts#L70)

查多对多中间表的两端（US-228）

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |

## Returns

readonly [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)[] \| `undefined`

## Remarks

返回 `undefined` 表示不是中间表。AiaoRx 传 `schemaManager.junctionEndpointsOf`：中间表在 `init()` 时才生成，
解析器在那之前就建好了，所以每次解析时现查。
