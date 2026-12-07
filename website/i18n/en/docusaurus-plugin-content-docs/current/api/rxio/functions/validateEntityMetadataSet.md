# validateEntityMetadataSet()

```ts
function validateEntityMetadataSet(
  metadataList,
  databaseSync?,
  isSyncTypeUnsupported?,
  isPermissionRuleUnsupported?
): readonly EntityMetadataValidationError[];
```

Defined in: [rxio/src/entity/metadata-validate.ts:973](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/metadata-validate.ts#L973)

跨实体聚合校验，并把全部违规排序后一次性返回。

## Parameters

| Parameter                      | Type                                                                                                                            | Description                                                               |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `metadataList`                 | readonly `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;[]                                 | 待校验的实体元数据集合                                                    |
| `databaseSync?`                | \| [`SyncOptions`](/api/rxio/type-aliases/SyncOptions.md) \| [`EntitySyncResolver`](/api/rxio/interfaces/EntitySyncResolver.md) | 数据库级 `rxdb.config.sync`，或实例解析器 `rxdb.entitySync`（含实例覆盖） |
| `isSyncTypeUnsupported?`       | `SyncTypeRestrictionLookup`                                                                                                     | 仓储级同步策略限制查询，见 SyncTypeRestrictionLookup                      |
| `isPermissionRuleUnsupported?` | `PermissionRuleRestrictionLookup`                                                                                               | 仓储级规则形式限制查询，见 PermissionRuleRestrictionLookup                |

## Returns

readonly [`EntityMetadataValidationError`](/api/rxio/interfaces/EntityMetadataValidationError.md)[]
