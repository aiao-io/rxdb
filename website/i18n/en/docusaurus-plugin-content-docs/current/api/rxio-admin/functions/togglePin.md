# togglePin()

```ts
function togglePin(state, key): TabsState;
```

Defined in: [tabs/tabs-ops.ts:186](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/tabs/tabs-ops.ts#L186)

切换固定状态，固定页签集中排在最前并保持各自相对顺序。

## Parameters

| Parameter | Type                                                   | Description |
| --------- | ------------------------------------------------------ | ----------- |
| `state`   | [`TabsState`](/api/rxio-admin/interfaces/TabsState.md) | 当前状态。  |
| `key`     | `string`                                               | 页签键。    |

## Returns

[`TabsState`](/api/rxio-admin/interfaces/TabsState.md)

新状态。
