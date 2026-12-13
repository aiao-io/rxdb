# decodeEnvelope()

```ts
function decodeEnvelope(text): CryptoEnvelope;
```

Defined in: [packages/rx-adapter-encrypted/src/envelope.ts:126](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-encrypted/src/envelope.ts#L126)

从磁盘文本形态解析。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `text`    | `string` |

## Returns

[`CryptoEnvelope`](/api/rx-adapter-encrypted/interfaces/CryptoEnvelope.md)

## Throws

任何输入格式错误都会抛 EncryptedDecryptError。
