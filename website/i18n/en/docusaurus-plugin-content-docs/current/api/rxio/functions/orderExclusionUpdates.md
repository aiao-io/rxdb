# orderExclusionUpdates()

```ts
function orderExclusionUpdates<T>(metadata, items, changeOf): T[];
```

Defined in: [rxio/src/system/exclusion-write-order.ts:114](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/exclusion-write-order.ts#L114)

给一个实体的一组更新排序：收窄类在前，其余保持原相对顺序（稳定分组，不做全排序）。

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter  | Type                                                                                                   | Description                                    |
| ---------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                                           | 实体元数据；没有区间排他时原样返回             |
| `items`    | readonly `T`[]                                                                                         | 待执行的更新                                   |
| `changeOf` | (`item`) => \| [`ExclusionUpdateChange`](/api/rxio/interfaces/ExclusionUpdateChange.md) \| `undefined` | 取一条更新的新旧值；取不到时按「不是收窄」处理 |

## Returns

`T`[]

排好序的新数组
