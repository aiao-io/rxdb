# expectedConditionalUniqueIndexNames()

```ts
function expectedConditionalUniqueIndexNames(metadata): string[];
```

Defined in: [packages/rx/src/system/constraint-drift.ts:49](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/constraint-drift.ts#L49)

元数据确定性生成的全部条件唯一索引名（`uq_`，阶段 B）。

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |

## Returns

`string`[]
