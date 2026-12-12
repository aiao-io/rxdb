# loadHistory()

```ts
function loadHistory(adapter, batch): Promise<void>;
```

Defined in: [rx-plugin-bom/src/resolve/history-api.ts:5](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/history-api.ts#L5)

按需装载历史写入通道；保持单事务装载与原错误合同。

## Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `adapter` | `BomLocalAdapter`                                                         |
| `batch`   | [`HistoryBatchInput`](/api/rx-plugin-bom/interfaces/HistoryBatchInput.md) |

## Returns

`Promise`&lt;`void`&gt;
