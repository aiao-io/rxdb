# normalizeDirectoryPath()

```ts
function normalizeDirectoryPath(path?): string;
```

Defined in: [rxio-plugin-storage/src/paths.ts:60](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/paths.ts#L60)

把目录路径规范化为以 `/` 开头且不带结尾 `/` 的形式。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `path?`   | `string` |

## Returns

`string`

## Throws

[StorageInvalidPathError](/api/rxio-plugin-storage/classes/StorageInvalidPathError.md) 路径含空段、反斜杠、`.`、`..` 或首尾空白时抛出。
