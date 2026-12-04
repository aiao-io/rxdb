# encodeCanonicalBase64()

```ts
function encodeCanonicalBase64(bytes): string;
```

Defined in: [v2/base64.ts:62](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/base64.ts#L62)

把字节序列编码为 RFC 4648 标准 base64（带规范 padding）。

## Parameters

| Parameter | Type         | Description  |
| --------- | ------------ | ------------ |
| `bytes`   | `Uint8Array` | 待编码字节。 |

## Returns

`string`

规范 base64 字符串；空输入返回空串。
