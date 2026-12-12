# closeAll()

```ts
function closeAll(state): TabsResult;
```

Defined in: [rx-admin/src/tabs/tabs-ops.ts:174](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-admin/src/tabs/tabs-ops.ts#L174)

关闭全部非固定页签；当前页签被关闭时优先回到第一个固定页签。

## Parameters

| Parameter | Type                                                 | Description |
| --------- | ---------------------------------------------------- | ----------- |
| `state`   | [`TabsState`](/api/rx-admin/interfaces/TabsState.md) | 当前状态。  |

## Returns

[`TabsResult`](/api/rx-admin/interfaces/TabsResult.md)

新状态与可能的跳转地址。
