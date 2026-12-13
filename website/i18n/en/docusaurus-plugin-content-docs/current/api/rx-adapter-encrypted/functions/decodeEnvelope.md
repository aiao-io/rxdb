# decodeEnvelope()

```ts
function decodeEnvelope(text): CryptoEnvelope;
```

Defined in: [rx-adapter-encrypted/src/envelope.ts:126](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-encrypted/src/envelope.ts#L126)

从磁盘文本形态解析。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `text`    | `string` |

## Returns

[`CryptoEnvelope`](/api/rx-adapter-encrypted/interfaces/CryptoEnvelope.md)

## Throws

任何输入格式错误都会抛 EncryptedDecryptError。
