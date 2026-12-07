# isWorkingTreeStatusEmpty()

```ts
function isWorkingTreeStatusEmpty(status): boolean;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/async-state.ts:273](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-working-tree/src/working-tree/async-state.ts#L273)

`status()` 的空：没有未提交变更。

## Parameters

| Parameter | Type                                                                                 |
| --------- | ------------------------------------------------------------------------------------ |
| `status`  | [`WorkingTreeStatus`](/api/rxio-plugin-working-tree/interfaces/WorkingTreeStatus.md) |

## Returns

`boolean`

## Remarks

判的是 `entryCount` 而不是 `clean`：两者在健康的库上等价，而 `clean` 还要求
「不在恢复中、无冲突」——一个正在恢复的空工作树按 `clean` 判会显示成「有内容」。
