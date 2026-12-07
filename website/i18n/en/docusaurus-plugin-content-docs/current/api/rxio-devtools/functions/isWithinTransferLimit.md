# isWithinTransferLimit()

```ts
function isWithinTransferLimit(totalBytes, negotiatedLimit): boolean;
```

Defined in: [provider/limits.ts:55](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/provider/limits.ts#L55)

判断声明的总字节数是否在协商上限之内。

## Parameters

| Parameter         | Type      | Description                                                                                               |
| ----------------- | --------- | --------------------------------------------------------------------------------------------------------- |
| `totalBytes`      | `unknown` | `TRANSFER_START` 声明的 `totalBytes`。                                                                    |
| `negotiatedLimit` | `number`  | [resolveNegotiatedTransferLimit](/api/rxio-devtools/functions/resolveNegotiatedTransferLimit.md) 的结果。 |

## Returns

`boolean`

在限额内时为 `true`；超出时调用方返回 `transfer_size_exceeded`。
