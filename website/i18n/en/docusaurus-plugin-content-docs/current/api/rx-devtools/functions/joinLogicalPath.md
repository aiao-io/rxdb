# joinLogicalPath()

```ts
function joinLogicalPath(segments): string;
```

Defined in: [packages/rx-devtools/src/provider/logical-path.ts:58](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/provider/logical-path.ts#L58)

把已校验的段拼回逻辑路径。

## Parameters

| Parameter  | Type                | Description                                                                                                                                                |
| ---------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `segments` | readonly `string`[] | 已通过 [parseLogicalPath](/api/rx-devtools/functions/parseLogicalPath.md) 或 [isValidPathSegment](/api/rx-devtools/functions/isValidPathSegment.md) 的段。 |

## Returns

`string`

规范形式的逻辑路径；根目录为空串。
