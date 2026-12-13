# validateEntityMetadataSet()

```ts
function validateEntityMetadataSet(
  metadataList,
  databaseSync?,
  isSyncTypeUnsupported?,
  isPermissionRuleUnsupported?,
  instance?
): readonly EntityMetadataValidationError[];
```

Defined in: [packages/rx/src/entity/metadata-validate.ts:1060](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/metadata-validate.ts#L1060)

跨实体聚合校验，并把全部违规排序后一次性返回。

## Parameters

| Parameter                      | Type                                                                                                                        | Description                                                                                          |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `metadataList`                 | readonly `Readonly`&lt;[`EntityMetadataType`](/api/rx/interfaces/EntityMetadataType.md)&gt;[]                               | 待校验的实体元数据集合                                                                               |
| `databaseSync?`                | \| [`SyncOptions`](/api/rx/type-aliases/SyncOptions.md) \| [`EntitySyncResolver`](/api/rx/interfaces/EntitySyncResolver.md) | 数据库级 `rx.config.sync`，或实例解析器 `rx.entitySync`（含实例覆盖）                                |
| `isSyncTypeUnsupported?`       | `SyncTypeRestrictionLookup`                                                                                                 | 仓储级同步策略限制查询，见 SyncTypeRestrictionLookup                                                 |
| `isPermissionRuleUnsupported?` | `PermissionRuleRestrictionLookup`                                                                                           | 仓储级规则形式限制查询，见 PermissionRuleRestrictionLookup                                           |
| `instance?`                    | [`EntityMetadataValidationInstance`](/api/rx/interfaces/EntityMetadataValidationInstance.md)                                | 实例配置里与校验相关的部分，见 [validateEntityMetadata](/api/rx/functions/validateEntityMetadata.md) |

## Returns

readonly [`EntityMetadataValidationError`](/api/rx/interfaces/EntityMetadataValidationError.md)[]
