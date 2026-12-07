# aesEncrypt()

```ts
function aesEncrypt(text): Promise<{
  cipherText: string;
  iv: string;
  key: string;
}>;
```

Defined in: [utils/src/crypto/aesEncrypt.ts:27](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/utils/src/crypto/aesEncrypt.ts#L27)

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
