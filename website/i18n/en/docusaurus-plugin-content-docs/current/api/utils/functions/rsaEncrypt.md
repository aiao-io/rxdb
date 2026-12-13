# rsaEncrypt()

```ts
function rsaEncrypt(text, publicKeyPem): Promise<string>;
```

Defined in: [utils/src/crypto/rsaEncrypt.ts:29](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/utils/src/crypto/rsaEncrypt.ts#L29)

RSA 加密

## Parameters

| Parameter      | Type     | Description  |
| -------------- | -------- | ------------ |
| `text`         | `string` | 明文         |
| `publicKeyPem` | `string` | PEM 格式公钥 |

## Returns

`Promise`&lt;`string`&gt;

Base64 编码密文
