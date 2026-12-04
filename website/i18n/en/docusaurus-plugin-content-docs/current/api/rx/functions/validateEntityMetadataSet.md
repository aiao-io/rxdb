# validateEntityMetadataSet()

```ts
function validateEntityMetadataSet(
  metadataList,
  databaseSync?,
  isSyncTypeUnsupported?,
  isPermissionRuleUnsupported?
): readonly EntityMetadataValidationError[];
```

Defined in: [rx/src/entity/metadata-validate.ts:973](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/metadata-validate.ts#L973)

跨实体聚合校验，并把全部违规排序后一次性返回。

## Parameters

| Parameter                      | Type                                                                                                                        | Description                                                               |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `metadataList`                 | readonly `Readonly`&lt;[`EntityMetadataType`](/api/rx/interfaces/EntityMetadataType.md)&gt;[]                               | 待校验的实体元数据集合                                                    |
| `databaseSync?`                | \| [`SyncOptions`](/api/rx/type-aliases/SyncOptions.md) \| [`EntitySyncResolver`](/api/rx/interfaces/EntitySyncResolver.md) | 数据库级 `rxdb.config.sync`，或实例解析器 `rxdb.entitySync`（含实例覆盖） |
| `isSyncTypeUnsupported?`       | `SyncTypeRestrictionLookup`                                                                                                 | 仓储级同步策略限制查询，见 SyncTypeRestrictionLookup                      |
| `isPermissionRuleUnsupported?` | `PermissionRuleRestrictionLookup`                                                                                           | 仓储级规则形式限制查询，见 PermissionRuleRestrictionLookup                |

## Returns

readonly [`EntityMetadataValidationError`](/api/rx/interfaces/EntityMetadataValidationError.md)[]
