# joinDirectoryAndFileName()

```ts
function joinDirectoryAndFileName(directoryPath, fileName): string;
```

Defined in: [packages/rx-plugin-storage/src/paths.ts:121](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-storage/src/paths.ts#L121)

连接 storage 目录和文件名，返回 OPFS 相对路径。

## Parameters

| Parameter       | Type                    |
| --------------- | ----------------------- |
| `directoryPath` | `string` \| `undefined` |
| `fileName`      | `string`                |

## Returns

`string`

## Throws

[StorageInvalidPathError](/api/rx-plugin-storage/classes/StorageInvalidPathError.md) 目录或文件名非法时抛出。
