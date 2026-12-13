# joinDirectoryPath()

```ts
function joinDirectoryPath(directoryPath, directoryName): string;
```

Defined in: [packages/rx-plugin-storage/src/paths.ts:135](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-storage/src/paths.ts#L135)

连接父目录和子目录名，返回 storage 绝对路径。

## Parameters

| Parameter       | Type                    |
| --------------- | ----------------------- |
| `directoryPath` | `string` \| `undefined` |
| `directoryName` | `string`                |

## Returns

`string`

## Throws

[StorageInvalidPathError](/api/rx-plugin-storage/classes/StorageInvalidPathError.md) 任一路径段非法时抛出。
