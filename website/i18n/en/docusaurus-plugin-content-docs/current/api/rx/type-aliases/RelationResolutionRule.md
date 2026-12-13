# RelationResolutionRule

```ts
type RelationResolutionRule = 'missingRelationPrimary' | 'multipleRelationPrimaries' | 'unsupportedRelationValueType';
```

Defined in: [packages/rx/src/entity/metadata-validate.ts:77](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/metadata-validate.ts#L77)

关系目标解析规则。

## Remarks

与 [MetadataValidationRule](/api/rx/type-aliases/MetadataValidationRule.md) 故意不合并：两者的产出方、产出时机和错误类型都不同。
本联合由字段描述 DTO 的生成入口产出。
