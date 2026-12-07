# getSyncConfig()

```ts
function getSyncConfig(metadata, globalSync?): SyncOptions | undefined;
```

Defined in: [rxio/src/sync-contract/sync-type-utils.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/sync-type-utils.ts#L30)

获取实体的有效同步配置（支持全局配置回退）

## Parameters

| Parameter     | Type                                                                                                                            | Description                                                                 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `metadata`    | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                                                                    | 实体元数据                                                                  |
| `globalSync?` | \| [`SyncOptions`](/api/rxio/type-aliases/SyncOptions.md) \| [`EntitySyncResolver`](/api/rxio/interfaces/EntitySyncResolver.md) | 全局同步配置（可选）；传实例解析器 `rxdb.entitySync` 时连同实例覆盖一起解析 |

## Returns

[`SyncOptions`](/api/rxio/type-aliases/SyncOptions.md) \| `undefined`

实体的有效同步配置，如果没有任何配置则返回 undefined
