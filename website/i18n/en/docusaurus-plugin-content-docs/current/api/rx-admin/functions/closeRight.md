# closeRight()

```ts
function closeRight(state, key): TabsResult;
```

Defined in: [packages/rx-admin/src/tabs/tabs-ops.ts:162](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-admin/src/tabs/tabs-ops.ts#L162)

关闭指定页签右侧的非固定页签。

## Parameters

| Parameter | Type                                                 | Description  |
| --------- | ---------------------------------------------------- | ------------ |
| `state`   | [`TabsState`](/api/rx-admin/interfaces/TabsState.md) | 当前状态。   |
| `key`     | `string`                                             | 基准页签键。 |

## Returns

[`TabsResult`](/api/rx-admin/interfaces/TabsResult.md)

新状态与可能的跳转地址。
