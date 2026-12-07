# StorageFilesystemFactory

```ts
type StorageFilesystemFactory = (rootDir, context) => StorageFilesystem;
```

Defined in: [rxio-plugin-storage/src/filesystem/storage-filesystem.ts:172](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-storage/src/filesystem/storage-filesystem.ts#L172)

按存储根目录创建后端实例的工厂。

## Parameters

| Parameter | Type                                                                                          | Description                                  |
| --------- | --------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `rootDir` | `string`                                                                                      | 已规范化的存储根目录相对路径（如 `files`）。 |
| `context` | [`StorageFilesystemContext`](/api/rxio-plugin-storage/interfaces/StorageFilesystemContext.md) | 宿主信息，供后端做启用前校验。               |

## Returns

[`StorageFilesystem`](/api/rxio-plugin-storage/interfaces/StorageFilesystem.md)
