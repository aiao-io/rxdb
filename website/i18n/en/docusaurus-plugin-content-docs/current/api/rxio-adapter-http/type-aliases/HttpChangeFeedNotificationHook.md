# HttpChangeFeedNotificationHook

```ts
type HttpChangeFeedNotificationHook = (report) => void;
```

Defined in: [rxio-adapter-http/src/http.interface.ts:430](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-http/src/http.interface.ts#L430)

诊断回调：收到一条读得懂的变更通知时被调用（无论是否被抑制）。

## Parameters

| Parameter | Type                                                                                                        |
| --------- | ----------------------------------------------------------------------------------------------------------- |
| `report`  | [`HttpChangeFeedNotificationReport`](/api/rxio-adapter-http/interfaces/HttpChangeFeedNotificationReport.md) |

## Returns

`void`

## Remarks

**同步调用、返回值忽略、抛错被丢弃**，与 [HttpChangeFeedUnavailableHook](/api/rxio-adapter-http/type-aliases/HttpChangeFeedUnavailableHook.md) 同一条口径：
诊断口失败绝不能带塌失效上报。
