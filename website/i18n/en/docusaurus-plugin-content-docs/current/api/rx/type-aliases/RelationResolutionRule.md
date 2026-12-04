# RelationResolutionRule

```ts
type RelationResolutionRule = 'missingRelationPrimary' | 'multipleRelationPrimaries' | 'unsupportedRelationValueType';
```

Defined in: [rx/src/entity/metadata-validate.ts:73](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/metadata-validate.ts#L73)

关系目标解析规则。

## Remarks

与 [MetadataValidationRule](/api/rx/type-aliases/MetadataValidationRule.md) 故意不合并：两者的产出方、产出时机和错误类型都不同。
本联合由字段描述 DTO 的生成入口产出。
