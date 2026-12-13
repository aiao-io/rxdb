# assertNoEntityConstraintDrift()

```ts
function assertNoEntityConstraintDrift(report): void;
```

Defined in: [packages/rx/src/system/constraint-drift.ts:106](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/constraint-drift.ts#L106)

断言一张实体表没有约束漂移。

## Parameters

| Parameter | Type                                                                               | Description                                                                                   |
| --------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `report`  | [`EntityConstraintDriftReport`](/api/rx/interfaces/EntityConstraintDriftReport.md) | 比对输入，见 [EntityConstraintDriftReport](/api/rx/interfaces/EntityConstraintDriftReport.md) |

## Returns

`void`

## Throws

[AiaoRxConstraintDriftError](/api/rx/classes/AiaoRxConstraintDriftError.md) 表缺失、或有缺失 / 多余的约束名时

## Remarks

只读判定、不自动补建：补建由用户写进 `migrations`，它恰好排在漂移检查之前执行。
表缺失同样 fail-fast——漂移检查的契约是「表应该存在」（缺表补建排在它之前），
静默跳过会把这轮 connect 变成一个两边语义不同的半成品。
