# joinLogicalPath()

```ts
function joinLogicalPath(segments): string;
```

Defined in: [provider/logical-path.ts:58](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/provider/logical-path.ts#L58)

把已校验的段拼回逻辑路径。

## Parameters

| Parameter  | Type                | Description                                                                                                                                                    |
| ---------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `segments` | readonly `string`[] | 已通过 [parseLogicalPath](/api/rxio-devtools/functions/parseLogicalPath.md) 或 [isValidPathSegment](/api/rxio-devtools/functions/isValidPathSegment.md) 的段。 |

## Returns

`string`

规范形式的逻辑路径；根目录为空串。
