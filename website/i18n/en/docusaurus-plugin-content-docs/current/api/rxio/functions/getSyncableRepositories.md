# getSyncableRepositories()

```ts
function getSyncableRepositories(entities, globalSync?): Readonly<EntityMetadataType>[];
```

Defined in: [rxio/src/sync-contract/sync-type-utils.ts:350](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/sync-type-utils.ts#L350)

获取需要同步的 repository 列表

## Parameters

| Parameter     | Type                                                                                                                            | Description                                                                 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `entities`    | `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;[]                                          | 实体元数据数组                                                              |
| `globalSync?` | \| [`SyncOptions`](/api/rxio/type-aliases/SyncOptions.md) \| [`EntitySyncResolver`](/api/rxio/interfaces/EntitySyncResolver.md) | 全局同步配置（可选）；传实例解析器 `rxdb.entitySync` 时连同实例覆盖一起解析 |

## Returns

`Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;[]

需要同步的实体列表

## Example

```ts
const entities = [todoMetadata, userMetadata, systemMetadata];
const syncable = getSyncableRepositories(entities);
// 返回: [todoMetadata, userMetadata] (排除 systemMetadata)
```
