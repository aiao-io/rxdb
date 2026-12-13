# compressToBase64Url()

```ts
function compressToBase64Url(value, format?): Promise<string>;
```

Defined in: [utils/src/string/compressToBase64Url.ts:9](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/utils/src/string/compressToBase64Url.ts#L9)

压缩字符串到 URL 安全的 Base64

## Parameters

| Parameter | Type                                       | Default value | Description  |
| --------- | ------------------------------------------ | ------------- | ------------ |
| `value`   | `string`                                   | `undefined`   | 待压缩字符串 |
| `format?` | `"deflate"` \| `"deflate-raw"` \| `"gzip"` | `'deflate'`   | 压缩格式     |

## Returns

`Promise`&lt;`string`&gt;

URL 安全的 Base64 字符串
