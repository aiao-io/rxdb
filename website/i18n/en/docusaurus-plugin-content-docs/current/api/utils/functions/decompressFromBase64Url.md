# decompressFromBase64Url()

```ts
function decompressFromBase64Url(value, format?): Promise<string>;
```

Defined in: [utils/src/string/decompressFromBase64Url.ts:9](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/utils/src/string/decompressFromBase64Url.ts#L9)

从 URL 安全的 Base64 解压字符串

## Parameters

| Parameter | Type                                       | Default value | Description              |
| --------- | ------------------------------------------ | ------------- | ------------------------ |
| `value`   | `string`                                   | `undefined`   | URL 安全的 Base64 字符串 |
| `format?` | `"deflate"` \| `"deflate-raw"` \| `"gzip"` | `'deflate'`   | 压缩格式                 |

## Returns

`Promise`&lt;`string`&gt;

解压后的字符串
