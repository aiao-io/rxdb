# toCapturedWrite()

```ts
function toCapturedWrite(change, unitId, origin): CapturedWrite;
```

Defined in: [rxio-plugin-working-tree/src/working-tree/capture-runtime.ts:138](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-working-tree/src/working-tree/capture-runtime.ts#L138)

把一条变更日志折成一次待捕获的写

## Parameters

| Parameter | Type                                                                                     | Description                             |
| --------- | ---------------------------------------------------------------------------------------- | --------------------------------------- |
| `change`  | [`ChangeCaptureSource`](/api/rxio-plugin-working-tree/interfaces/ChangeCaptureSource.md) | 变更日志列集                            |
| `unitId`  | `string`                                                                                 | 本次原子边界的单元 id；整事务共用同一个 |
| `origin`  | [`WriteEntryOrigin`](/api/rxio-plugin-working-tree/type-aliases/WriteEntryOrigin.md)     | 该写的来源                              |

## Returns

[`CapturedWrite`](/api/rxio-plugin-working-tree/interfaces/CapturedWrite.md)

[CapturedWrite](/api/rxio-plugin-working-tree/interfaces/CapturedWrite.md)
