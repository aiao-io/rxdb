# closeAll()

```ts
function closeAll(state): TabsResult;
```

Defined in: [packages/rx-admin/src/tabs/tabs-ops.ts:174](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/tabs/tabs-ops.ts#L174)

关闭全部非固定页签；当前页签被关闭时优先回到第一个固定页签。

## Parameters

| Parameter | Type                                                 | Description |
| --------- | ---------------------------------------------------- | ----------- |
| `state`   | [`TabsState`](/api/rx-admin/interfaces/TabsState.md) | 当前状态。  |

## Returns

[`TabsResult`](/api/rx-admin/interfaces/TabsResult.md)

新状态与可能的跳转地址。
