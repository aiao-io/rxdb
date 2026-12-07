# MetadataValidationRule

```ts
type MetadataValidationRule =
  | 'unknownFormat'
  | 'formatTypeMismatch'
  | 'formatOnRelation'
  | 'readonlyOnRelation'
  | 'missingFormatConfig'
  | 'invalidFormatConfig'
  | 'invalidRange'
  | 'missingEnum'
  | 'invalidEnumConfig'
  | 'duplicateEnum'
  | 'enumOptionsMismatch'
  | 'invalidOptionsConfig'
  | 'cardinalityConflict'
  | 'unsupportedRepositorySyncType'
  | 'missingQueryCacheAdapter'
  | 'invalidPermissions'
  | 'invalidAccess'
  | 'invalidManualOrder'
  | 'invalidCheck'
  | 'invalidIndexWhere'
  | 'invalidExclusion'
  | 'reservedName';
```

Defined in: [rxio/src/entity/metadata-validate.ts:42](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/metadata-validate.ts#L42)

注册期元数据校验规则。

## Remarks

全集 22 项，由 [validateEntityMetadata](/api/rxio/functions/validateEntityMetadata.md) 产出。
`missingRelationPrimary` / `unsupportedRelationValueType` 属于 [RelationResolutionRule](/api/rxio/type-aliases/RelationResolutionRule.md)，
由字段描述 DTO 的生成阶段产出，不在本联合内。
