# HttpChangeFeedUnavailableHook

```ts
type HttpChangeFeedUnavailableHook = (report) => void;
```

Defined in: [packages/rx-adapter-http/src/http.interface.ts:361](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-http/src/http.interface.ts#L361)

诊断回调：变更通知通道不可用时被调用。

## Parameters

| Parameter | Type                                                                                                    |
| --------- | ------------------------------------------------------------------------------------------------------- |
| `report`  | [`HttpChangeFeedUnavailableReport`](/api/rx-adapter-http/interfaces/HttpChangeFeedUnavailableReport.md) |

## Returns

`void`

## Remarks

**同步调用、返回值忽略、抛错被丢弃**，与 [HttpEtagUnreadableHook](/api/rx-adapter-http/type-aliases/HttpEtagUnreadableHook.md) 同一条口径。
