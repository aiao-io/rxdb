# RelationResolutionRule

```ts
type RelationResolutionRule = 'missingRelationPrimary' | 'multipleRelationPrimaries' | 'unsupportedRelationValueType';
```

Defined in: [rxio/src/entity/metadata-validate.ts:73](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/metadata-validate.ts#L73)

关系目标解析规则。

## Remarks

与 [MetadataValidationRule](/api/rxio/type-aliases/MetadataValidationRule.md) 故意不合并：两者的产出方、产出时机和错误类型都不同。
本联合由字段描述 DTO 的生成入口产出。
