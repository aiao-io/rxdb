# decodeEnvelope()

```ts
function decodeEnvelope(text): CryptoEnvelope;
```

Defined in: [rxio-adapter-encrypted/src/envelope.ts:126](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-encrypted/src/envelope.ts#L126)

从磁盘文本形态解析。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `text`    | `string` |

## Returns

[`CryptoEnvelope`](/api/rxio-adapter-encrypted/interfaces/CryptoEnvelope.md)

## Throws

任何输入格式错误都会抛 EncryptedDecryptError。
