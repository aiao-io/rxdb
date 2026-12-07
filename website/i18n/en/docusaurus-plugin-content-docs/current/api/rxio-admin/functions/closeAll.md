# closeAll()

```ts
function closeAll(state): TabsResult;
```

Defined in: [tabs/tabs-ops.ts:174](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-ops.ts#L174)

关闭全部非固定页签；当前页签被关闭时优先回到第一个固定页签。

## Parameters

| Parameter | Type                                                   | Description |
| --------- | ------------------------------------------------------ | ----------- |
| `state`   | [`TabsState`](/api/rxio-admin/interfaces/TabsState.md) | 当前状态。  |

## Returns

[`TabsResult`](/api/rxio-admin/interfaces/TabsResult.md)

新状态与可能的跳转地址。
