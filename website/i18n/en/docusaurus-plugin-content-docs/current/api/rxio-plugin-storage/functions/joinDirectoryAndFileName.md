# joinDirectoryAndFileName()

```ts
function joinDirectoryAndFileName(directoryPath, fileName): string;
```

Defined in: [rxio-plugin-storage/src/paths.ts:121](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-storage/src/paths.ts#L121)

连接 storage 目录和文件名，返回 OPFS 相对路径。

## Parameters

| Parameter       | Type                    |
| --------------- | ----------------------- |
| `directoryPath` | `string` \| `undefined` |
| `fileName`      | `string`                |

## Returns

`string`

## Throws

[StorageInvalidPathError](/api/rxio-plugin-storage/classes/StorageInvalidPathError.md) 目录或文件名非法时抛出。
