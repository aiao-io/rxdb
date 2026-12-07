# base64Encode()

```ts
function base64Encode(value): string;
```

Defined in: [utils/src/crypto/base64Encode.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/utils/src/crypto/base64Encode.ts#L36)

将 UTF-8 文本或字节数据编码为 Base64。

## Parameters

| Parameter | Type                                                                             | Description            |
| --------- | -------------------------------------------------------------------------------- | ---------------------- |
| `value`   | `string` \| `number`[] \| `ArrayBuffer` \| `Uint8Array`&lt;`ArrayBufferLike`&gt; | UTF-8 字符串或字节数据 |

## Returns

`string`

Base64 字符串
