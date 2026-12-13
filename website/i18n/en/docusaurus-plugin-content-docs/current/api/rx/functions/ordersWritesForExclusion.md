# ordersWritesForExclusion()

```ts
function ordersWritesForExclusion(metadata): boolean;
```

Defined in: [packages/rx/src/system/exclusion-write-order.ts:32](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/exclusion-write-order.ts#L32)

实体的写入是否按「删除 → 更新 → 插入」排（声明了区间排他即是）。

## Parameters

| Parameter  | Type                                                       | Description |
| ---------- | ---------------------------------------------------------- | ----------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) | 实体元数据  |

## Returns

`boolean`
