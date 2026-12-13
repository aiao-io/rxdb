# loadHistory()

```ts
function loadHistory(adapter, batch): Promise<void>;
```

Defined in: [rx-plugin-bom/src/resolve/history-api.ts:5](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/resolve/history-api.ts#L5)

按需装载历史写入通道；保持单事务装载与原错误合同。

## Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `adapter` | `BomLocalAdapter`                                                         |
| `batch`   | [`HistoryBatchInput`](/api/rx-plugin-bom/interfaces/HistoryBatchInput.md) |

## Returns

`Promise`&lt;`void`&gt;
