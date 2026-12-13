# advancedIndexesOf()

```ts
function advancedIndexesOf(metadata): readonly EntityIndexMetadataOptions[];
```

Defined in: [packages/rx/src/entity/advanced-index.ts:33](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/advanced-index.ts#L33)

读取需要生成列、表达式或索引方法支持的声明，不接管旧普通/条件唯一索引。

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |

## Returns

readonly [`EntityIndexMetadataOptions`](/api/rx/interfaces/EntityIndexMetadataOptions.md)[]
