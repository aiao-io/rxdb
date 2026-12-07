# togglePin()

```ts
function togglePin(state, key): TabsState;
```

Defined in: [tabs/tabs-ops.ts:186](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-ops.ts#L186)

切换固定状态，固定页签集中排在最前并保持各自相对顺序。

## Parameters

| Parameter | Type                                                   | Description |
| --------- | ------------------------------------------------------ | ----------- |
| `state`   | [`TabsState`](/api/rxio-admin/interfaces/TabsState.md) | 当前状态。  |
| `key`     | `string`                                               | 页签键。    |

## Returns

[`TabsState`](/api/rxio-admin/interfaces/TabsState.md)

新状态。
