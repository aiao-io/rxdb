# rsaDecrypt()

```ts
function rsaDecrypt(cipherText, privateKeyPem): Promise<string>;
```

Defined in: [packages/utils/src/crypto/rsaDecrypt.ts:27](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/crypto/rsaDecrypt.ts#L27)

RSA 解密

## Parameters

| Parameter       | Type     | Description     |
| --------------- | -------- | --------------- |
| `cipherText`    | `string` | Base64 编码密文 |
| `privateKeyPem` | `string` | PEM 格式私钥    |

## Returns

`Promise`&lt;`string`&gt;

解密后的明文
