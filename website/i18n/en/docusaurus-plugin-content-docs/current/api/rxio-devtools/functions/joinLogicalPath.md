# joinLogicalPath()

```ts
function joinLogicalPath(segments): string;
```

Defined in: [provider/logical-path.ts:58](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/logical-path.ts#L58)

把已校验的段拼回逻辑路径。

## Parameters

| Parameter  | Type                | Description                                                                                                                                                    |
| ---------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `segments` | readonly `string`[] | 已通过 [parseLogicalPath](/api/rxio-devtools/functions/parseLogicalPath.md) 或 [isValidPathSegment](/api/rxio-devtools/functions/isValidPathSegment.md) 的段。 |

## Returns

`string`

规范形式的逻辑路径；根目录为空串。
