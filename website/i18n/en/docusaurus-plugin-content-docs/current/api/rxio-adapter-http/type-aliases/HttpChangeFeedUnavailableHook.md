# HttpChangeFeedUnavailableHook

```ts
type HttpChangeFeedUnavailableHook = (report) => void;
```

Defined in: [rxio-adapter-http/src/http.interface.ts:361](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-http/src/http.interface.ts#L361)

诊断回调：变更通知通道不可用时被调用。

## Parameters

| Parameter | Type                                                                                                      |
| --------- | --------------------------------------------------------------------------------------------------------- |
| `report`  | [`HttpChangeFeedUnavailableReport`](/api/rxio-adapter-http/interfaces/HttpChangeFeedUnavailableReport.md) |

## Returns

`void`

## Remarks

**同步调用、返回值忽略、抛错被丢弃**，与 [HttpEtagUnreadableHook](/api/rxio-adapter-http/type-aliases/HttpEtagUnreadableHook.md) 同一条口径。
