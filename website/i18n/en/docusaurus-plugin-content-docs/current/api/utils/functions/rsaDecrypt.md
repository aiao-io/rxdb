# rsaDecrypt()

```ts
function rsaDecrypt(cipherText, privateKeyPem): Promise<string>;
```

Defined in: [utils/src/crypto/rsaDecrypt.ts:27](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/utils/src/crypto/rsaDecrypt.ts#L27)

RSA 解密

## Parameters

| Parameter       | Type     | Description     |
| --------------- | -------- | --------------- |
| `cipherText`    | `string` | Base64 编码密文 |
| `privateKeyPem` | `string` | PEM 格式私钥    |

## Returns

`Promise`&lt;`string`&gt;

解密后的明文
