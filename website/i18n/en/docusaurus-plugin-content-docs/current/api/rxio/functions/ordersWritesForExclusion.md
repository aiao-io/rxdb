# ordersWritesForExclusion()

```ts
function ordersWritesForExclusion(metadata): boolean;
```

Defined in: [rxio/src/system/exclusion-write-order.ts:32](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/exclusion-write-order.ts#L32)

实体的写入是否按「删除 → 更新 → 插入」排（声明了区间排他即是）。

## Parameters

| Parameter  | Type                                                         | Description |
| ---------- | ------------------------------------------------------------ | ----------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | 实体元数据  |

## Returns

`boolean`
