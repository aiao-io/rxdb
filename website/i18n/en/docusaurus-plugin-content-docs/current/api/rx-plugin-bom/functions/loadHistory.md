# loadHistory()

```ts
function loadHistory(adapter, batch): Promise<void>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/history-api.ts:5](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/history-api.ts#L5)

按需装载历史写入通道；保持单事务装载与原错误合同。

## Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `adapter` | `BomLocalAdapter`                                                         |
| `batch`   | [`HistoryBatchInput`](/api/rx-plugin-bom/interfaces/HistoryBatchInput.md) |

## Returns

`Promise`&lt;`void`&gt;
