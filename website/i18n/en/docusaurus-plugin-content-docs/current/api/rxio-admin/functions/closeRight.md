# closeRight()

```ts
function closeRight(state, key): TabsResult;
```

Defined in: [tabs/tabs-ops.ts:162](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-ops.ts#L162)

关闭指定页签右侧的非固定页签。

## Parameters

| Parameter | Type                                                   | Description  |
| --------- | ------------------------------------------------------ | ------------ |
| `state`   | [`TabsState`](/api/rxio-admin/interfaces/TabsState.md) | 当前状态。   |
| `key`     | `string`                                               | 基准页签键。 |

## Returns

[`TabsResult`](/api/rxio-admin/interfaces/TabsResult.md)

新状态与可能的跳转地址。
