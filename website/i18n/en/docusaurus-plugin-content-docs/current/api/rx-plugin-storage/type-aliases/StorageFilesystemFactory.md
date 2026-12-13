# StorageFilesystemFactory

```ts
type StorageFilesystemFactory = (rootDir, context) => StorageFilesystem;
```

Defined in: [rx-plugin-storage/src/filesystem/storage-filesystem.ts:172](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-storage/src/filesystem/storage-filesystem.ts#L172)

按存储根目录创建后端实例的工厂。

## Parameters

| Parameter | Type                                                                                        | Description                                  |
| --------- | ------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `rootDir` | `string`                                                                                    | 已规范化的存储根目录相对路径（如 `files`）。 |
| `context` | [`StorageFilesystemContext`](/api/rx-plugin-storage/interfaces/StorageFilesystemContext.md) | 宿主信息，供后端做启用前校验。               |

## Returns

[`StorageFilesystem`](/api/rx-plugin-storage/interfaces/StorageFilesystem.md)
