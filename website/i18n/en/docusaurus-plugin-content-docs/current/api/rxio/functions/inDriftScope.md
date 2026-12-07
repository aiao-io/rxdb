# inDriftScope()

```ts
function inDriftScope(name): boolean;
```

Defined in: [rxio/src/system/constraint-drift.ts:73](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/system/constraint-drift.ts#L73)

是否在比对范围内（`ck_` / `uq_` / `ex_` 起头）。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `name`    | `string` |

## Returns

`boolean`

## Remarks

适配器读目录时按对象类别用**各自的**前缀过滤（表 SQL 里的命名约束只认 `ck_`、索引只认 `uq_`、
触发器只认 `ex_`），本函数回答的是「这个名字归不归漂移检查管」。
