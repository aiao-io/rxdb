# aesEncrypt()

```ts
function aesEncrypt(text): Promise<{
  cipherText: string;
  iv: string;
  key: string;
}>;
```

Defined in: [packages/utils/src/crypto/aesEncrypt.ts:27](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/utils/src/crypto/aesEncrypt.ts#L27)

AES 加密

## Parameters

| Parameter | Type     | Description |
| --------- | -------- | ----------- |
| `text`    | `string` | 明文        |

## Returns

`Promise`&lt;\{
`cipherText`: `string`;
`iv`: `string`;
`key`: `string`;
\}&gt;

加密结果。返回的 key 必须与密文分开存储并独立保护
