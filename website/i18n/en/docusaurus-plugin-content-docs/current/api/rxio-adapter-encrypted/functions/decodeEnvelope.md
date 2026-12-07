# decodeEnvelope()

```ts
function decodeEnvelope(text): CryptoEnvelope;
```

Defined in: [rxio-adapter-encrypted/src/envelope.ts:126](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/envelope.ts#L126)

从磁盘文本形态解析。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `text`    | `string` |

## Returns

[`CryptoEnvelope`](/api/rxio-adapter-encrypted/interfaces/CryptoEnvelope.md)

## Throws

任何输入格式错误都会抛 EncryptedDecryptError。
