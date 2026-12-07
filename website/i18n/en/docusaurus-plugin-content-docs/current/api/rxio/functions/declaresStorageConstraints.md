# declaresStorageConstraints()

```ts
function declaresStorageConstraints(metadata): boolean;
```

Defined in: [rxio/src/system/constraint-drift.ts:83](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/constraint-drift.ts#L83)

实体是否声明了任何声明式存储约束（CHECK / 条件唯一索引 / 区间排他，含继承来的）。

## Parameters

| Parameter  | Type                                                         |
| ---------- | ------------------------------------------------------------ |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) |

## Returns

`boolean`

## Remarks

能力判定（AC#6：适配器没有漂移检查即报不支持）与 SQLite 宿主版本门槛（AC#7）都以它为准：
一项都没声明的应用不受这两道门影响。
