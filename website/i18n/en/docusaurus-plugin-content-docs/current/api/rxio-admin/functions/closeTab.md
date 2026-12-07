# closeTab()

```ts
function closeTab(state, key): TabsResult;
```

Defined in: [tabs/tabs-ops.ts:126](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/tabs/tabs-ops.ts#L126)

关闭页签；固定页签不可关闭。关闭当前页签时挑选最近访问的页签作为下一个，没有历史则取右邻再取左邻。

## Parameters

| Parameter | Type                                                   | Description |
| --------- | ------------------------------------------------------ | ----------- |
| `state`   | [`TabsState`](/api/rxio-admin/interfaces/TabsState.md) | 当前状态。  |
| `key`     | `string`                                               | 页签键。    |

## Returns

[`TabsResult`](/api/rxio-admin/interfaces/TabsResult.md)

新状态与可能的跳转地址。
