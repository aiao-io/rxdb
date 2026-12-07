# randomString()

```ts
function randomString(size?, alphabet?): string;
```

Defined in: [utils/src/random/randomString.ts:27](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/utils/src/random/randomString.ts#L27)

使用 Web Crypto 和 rejection sampling 生成无偏随机字符串。

## Parameters

| Parameter   | Type     | Default value | Description |
| ----------- | -------- | ------------- | ----------- |
| `size?`     | `number` | `16`          | 结果长度    |
| `alphabet?` | `string` | `URL_ALL`     | 可选字符集  |

## Returns

`string`

随机字符串
