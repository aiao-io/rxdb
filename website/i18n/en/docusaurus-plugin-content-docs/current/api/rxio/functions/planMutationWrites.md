# planMutationWrites()

```ts
function planMutationWrites<T>(mutations): EntityWriteStep<T>[];
```

Defined in: [rxio/src/system/exclusion-write-order.ts:160](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/exclusion-write-order.ts#L160)

给一次批量写入（`mutations`）排执行顺序。

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter   | Type                                                                      | Description |
| ----------- | ------------------------------------------------------------------------- | ----------- |
| `mutations` | [`RxDBMutationsMap`](/api/rxio/interfaces/RxDBMutationsMap.md)&lt;`T`&gt; | 批量写入    |

## Returns

[`EntityWriteStep`](/api/rxio/interfaces/EntityWriteStep.md)&lt;`T`&gt;[]

依次执行的步骤

## Remarks

没有区间排他的实体维持原顺序：插入 → 更新 → 删除。声明了区间排他的实体，删除与更新提到
全部插入之前（删除 → 更新 → 插入），更新内部收窄类在前（见本文件 @fileoverview）。

同一批里**既被创建、又被更新 / 删除**的同一个实例不提前——提前会改写它的语义
（先更新一行还不存在的行、再插入，终态就丢了那次更新）；它们留在原来的位置。
