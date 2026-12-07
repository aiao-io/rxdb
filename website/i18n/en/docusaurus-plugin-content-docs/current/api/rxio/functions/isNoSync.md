# isNoSync()

```ts
function isNoSync(metadata, globalSync?): boolean;
```

Defined in: [rxio/src/sync-contract/sync-type-utils.ts:331](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/sync-type-utils.ts#L331)

检查 repository 是否完全不同步

## Parameters

| Parameter     | Type                                                                                                                            | Description                                                                 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `metadata`    | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                                                                    | 实体元数据                                                                  |
| `globalSync?` | \| [`SyncOptions`](/api/rxio/type-aliases/SyncOptions.md) \| [`EntitySyncResolver`](/api/rxio/interfaces/EntitySyncResolver.md) | 全局同步配置（可选）；传实例解析器 `rxdb.entitySync` 时连同实例覆盖一起解析 |

## Returns

`boolean`

是否不同步

## Example

```ts
isNoSync(metadataFull); // false
isNoSync(metadataRemote); // false
isNoSync(metadataLocal); // false
isNoSync(metadataNone); // true (系统表)
```
