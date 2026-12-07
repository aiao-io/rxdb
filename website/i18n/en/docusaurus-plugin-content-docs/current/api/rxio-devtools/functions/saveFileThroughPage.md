# saveFileThroughPage()

```ts
function saveFileThroughPage(file, name): Promise<void>;
```

Defined in: [connector-providers.ts:76](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/connector-providers.ts#L76)

用页面自己的下载路径保存一个文件。

## Parameters

| Parameter | Type     | Description    |
| --------- | -------- | -------------- |
| `file`    | `File`   | 要保存的文件。 |
| `name`    | `string` | 建议的文件名。 |

## Returns

`Promise`&lt;`void`&gt;

## Remarks

字节不进 JS 堆也不过 wire——object URL 让 Blob 继续由 OPFS 承载。
见 OPFS provider 模块头第 2 条。
