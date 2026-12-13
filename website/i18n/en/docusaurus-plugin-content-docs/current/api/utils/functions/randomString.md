# randomString()

```ts
function randomString(size?, alphabet?): string;
```

Defined in: [utils/src/random/randomString.ts:27](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/utils/src/random/randomString.ts#L27)

使用 Web Crypto 和 rejection sampling 生成无偏随机字符串。

## Parameters

| Parameter   | Type     | Default value | Description |
| ----------- | -------- | ------------- | ----------- |
| `size?`     | `number` | `16`          | 结果长度    |
| `alphabet?` | `string` | `URL_ALL`     | 可选字符集  |

## Returns

`string`

随机字符串
