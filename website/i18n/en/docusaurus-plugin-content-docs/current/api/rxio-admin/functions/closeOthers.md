# closeOthers()

```ts
function closeOthers(state, key): TabsResult;
```

Defined in: [tabs/tabs-ops.ts:138](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-ops.ts#L138)

关闭其余页签（保留固定页签与指定页签）。

## Parameters

| Parameter | Type                                                   | Description    |
| --------- | ------------------------------------------------------ | -------------- |
| `state`   | [`TabsState`](/api/rxio-admin/interfaces/TabsState.md) | 当前状态。     |
| `key`     | `string`                                               | 保留的页签键。 |

## Returns

[`TabsResult`](/api/rxio-admin/interfaces/TabsResult.md)

新状态与可能的跳转地址。
