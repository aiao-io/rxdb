# reorderTab()

```ts
function reorderTab(state, key, toIndex): TabsState;
```

Defined in: [tabs/tabs-ops.ts:199](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-ops.ts#L199)

把页签移到目标位置；目标位置被限制在其所属分组（固定 / 非固定）之内。

## Parameters

| Parameter | Type                                                   | Description                  |
| --------- | ------------------------------------------------------ | ---------------------------- |
| `state`   | [`TabsState`](/api/rxio-admin/interfaces/TabsState.md) | 当前状态。                   |
| `key`     | `string`                                               | 页签键。                     |
| `toIndex` | `number`                                               | 目标下标（相对整条页签栏）。 |

## Returns

[`TabsState`](/api/rxio-admin/interfaces/TabsState.md)

新状态。
