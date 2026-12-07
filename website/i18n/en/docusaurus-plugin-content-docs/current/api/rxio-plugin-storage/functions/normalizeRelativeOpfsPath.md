# normalizeRelativeOpfsPath()

```ts
function normalizeRelativeOpfsPath(path): string;
```

Defined in: [rxio-plugin-storage/src/paths.ts:94](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/paths.ts#L94)

把 storage 路径规范化为不带开头 `/` 的 OPFS 相对路径。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `path`    | `string` |

## Returns

`string`

## Throws

[StorageInvalidPathError](/api/rxio-plugin-storage/classes/StorageInvalidPathError.md) 路径包含非法段时抛出。
