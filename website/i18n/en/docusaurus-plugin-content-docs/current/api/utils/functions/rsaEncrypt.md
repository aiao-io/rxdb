# rsaEncrypt()

```ts
function rsaEncrypt(text, publicKeyPem): Promise<string>;
```

Defined in: [packages/utils/src/crypto/rsaEncrypt.ts:29](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/crypto/rsaEncrypt.ts#L29)

RSA 加密

## Parameters

| Parameter      | Type     | Description  |
| -------------- | -------- | ------------ |
| `text`         | `string` | 明文         |
| `publicKeyPem` | `string` | PEM 格式公钥 |

## Returns

`Promise`&lt;`string`&gt;

Base64 编码密文
