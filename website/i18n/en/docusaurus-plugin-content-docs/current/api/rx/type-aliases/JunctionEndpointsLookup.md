# JunctionEndpointsLookup

```ts
type JunctionEndpointsLookup = (metadata) => readonly EntityMetadata[] | undefined;
```

Defined in: [rx/src/sync-contract/entity-sync-resolver.ts:70](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/sync-contract/entity-sync-resolver.ts#L70)

查多对多中间表的两端（US-228）

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |

## Returns

readonly [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)[] \| `undefined`

## Remarks

返回 `undefined` 表示不是中间表。RxDB 传 `schemaManager.junctionEndpointsOf`：中间表在 `init()` 时才生成，
解析器在那之前就建好了，所以每次解析时现查。
