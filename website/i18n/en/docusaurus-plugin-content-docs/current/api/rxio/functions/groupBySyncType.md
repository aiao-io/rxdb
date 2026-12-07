# groupBySyncType()

```ts
function groupBySyncType(entities, globalSync?): Record<RepositorySyncType, EntityMetadata[]>;
```

Defined in: [rxio/src/sync-contract/sync-type-utils.ts:376](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/sync-type-utils.ts#L376)

按同步类型分组 repositories

## Parameters

| Parameter     | Type                                                                                                                            | Description                                                                 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `entities`    | `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;[]                                          | 实体元数据数组                                                              |
| `globalSync?` | \| [`SyncOptions`](/api/rxio/type-aliases/SyncOptions.md) \| [`EntitySyncResolver`](/api/rxio/interfaces/EntitySyncResolver.md) | 全局同步配置（可选）；传实例解析器 `rxdb.entitySync` 时连同实例覆盖一起解析 |

## Returns

`Record`&lt;[`RepositorySyncType`](/api/rxio/type-aliases/RepositorySyncType.md), [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)[]&gt;

按同步类型分组的实体

## Example

```ts
const grouped = groupBySyncType(entities);
// 返回: {
//   full: [todoMetadata, commentMetadata],
//   filter: [orderMetadata],
//   remote: [userMetadata],
//   local: [draftMetadata],
//   none: [systemMetadata]
// }
```
