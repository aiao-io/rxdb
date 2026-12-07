# closeOthers()

```ts
function closeOthers(state, key): TabsResult;
```

Defined in: [tabs/tabs-ops.ts:138](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/tabs/tabs-ops.ts#L138)

关闭其余页签（保留固定页签与指定页签）。

## Parameters

| Parameter | Type                                                   | Description    |
| --------- | ------------------------------------------------------ | -------------- |
| `state`   | [`TabsState`](/api/rxio-admin/interfaces/TabsState.md) | 当前状态。     |
| `key`     | `string`                                               | 保留的页签键。 |

## Returns

[`TabsResult`](/api/rxio-admin/interfaces/TabsResult.md)

新状态与可能的跳转地址。
