# expectedExclusionConstraintNames()

```ts
function expectedExclusionConstraintNames(metadata): string[];
```

Defined in: [rxio/src/system/constraint-drift.ts:56](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/constraint-drift.ts#L56)

元数据确定性生成的全部区间排他约束名（`ex_`，阶段 C）。

## Parameters

| Parameter  | Type                                                         |
| ---------- | ------------------------------------------------------------ |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) |

## Returns

`string`[]

## Remarks

这是**约束**名：PG 上就是 `EXCLUDE` 约束本身；SQLite 上每条约束落成两个触发器，
适配器用 `exclusionTriggerNames` 展开后再比对。
