# rsaEncrypt()

```ts
function rsaEncrypt(text, publicKeyPem): Promise<string>;
```

Defined in: [utils/src/crypto/rsaEncrypt.ts:29](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/utils/src/crypto/rsaEncrypt.ts#L29)

RSA 加密

## Parameters

| Parameter      | Type     | Description  |
| -------------- | -------- | ------------ |
| `text`         | `string` | 明文         |
| `publicKeyPem` | `string` | PEM 格式公钥 |

## Returns

`Promise`&lt;`string`&gt;

Base64 编码密文
