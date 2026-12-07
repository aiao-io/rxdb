# joinDirectoryPath()

```ts
function joinDirectoryPath(directoryPath, directoryName): string;
```

Defined in: [rxio-plugin-storage/src/paths.ts:135](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-storage/src/paths.ts#L135)

连接父目录和子目录名，返回 storage 绝对路径。

## Parameters

| Parameter       | Type                    |
| --------------- | ----------------------- |
| `directoryPath` | `string` \| `undefined` |
| `directoryName` | `string`                |

## Returns

`string`

## Throws

[StorageInvalidPathError](/api/rxio-plugin-storage/classes/StorageInvalidPathError.md) 任一路径段非法时抛出。
