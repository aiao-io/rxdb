# isWithinTransferLimit()

```ts
function isWithinTransferLimit(totalBytes, negotiatedLimit): boolean;
```

Defined in: [packages/rx-devtools/src/provider/limits.ts:55](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/provider/limits.ts#L55)

判断声明的总字节数是否在协商上限之内。

## Parameters

| Parameter         | Type      | Description                                                                                             |
| ----------------- | --------- | ------------------------------------------------------------------------------------------------------- |
| `totalBytes`      | `unknown` | `TRANSFER_START` 声明的 `totalBytes`。                                                                  |
| `negotiatedLimit` | `number`  | [resolveNegotiatedTransferLimit](/api/rx-devtools/functions/resolveNegotiatedTransferLimit.md) 的结果。 |

## Returns

`boolean`

在限额内时为 `true`；超出时调用方返回 `transfer_size_exceeded`。
