# StorageFilesystemFactory

```ts
type StorageFilesystemFactory = (rootDir, context) => StorageFilesystem;
```

Defined in: [rxio-plugin-storage/src/filesystem/storage-filesystem.ts:172](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-storage/src/filesystem/storage-filesystem.ts#L172)

按存储根目录创建后端实例的工厂。

## Parameters

| Parameter | Type                                                                                          | Description                                  |
| --------- | --------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `rootDir` | `string`                                                                                      | 已规范化的存储根目录相对路径（如 `files`）。 |
| `context` | [`StorageFilesystemContext`](/api/rxio-plugin-storage/interfaces/StorageFilesystemContext.md) | 宿主信息，供后端做启用前校验。               |

## Returns

[`StorageFilesystem`](/api/rxio-plugin-storage/interfaces/StorageFilesystem.md)
