# HttpEtagUnreadableHook

```ts
type HttpEtagUnreadableHook = (report) => void;
```

Defined in: [rxio-adapter-http/src/http.interface.ts:314](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-http/src/http.interface.ts#L314)

诊断回调：条件请求开着却读不到 `ETag` 时被调用。

## Parameters

| Parameter | Type                                                                                        |
| --------- | ------------------------------------------------------------------------------------------- |
| `report`  | [`HttpEtagUnreadableReport`](/api/rxio-adapter-http/interfaces/HttpEtagUnreadableReport.md) |

## Returns

`void`

## Remarks

**同步调用、返回值忽略、抛错被丢弃**（见 `HttpAdapterOptions.onEtagUnreadable`）。
想做异步上报的实现要自己 `catch`：本回调是包内唯一的输出通道，
它自己失败时没有第二条通道可以报告这次失败。
