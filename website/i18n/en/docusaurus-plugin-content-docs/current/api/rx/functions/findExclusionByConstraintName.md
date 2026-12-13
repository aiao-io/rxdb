# findExclusionByConstraintName()

```ts
function findExclusionByConstraintName(metadata, constraintName): CompiledExclusionConstraint | undefined;
```

Defined in: [packages/rx/src/entity/exclusion-constraint.ts:288](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/exclusion-constraint.ts#L288)

按约束名反查实体元数据里声明的区间排他（违约归一化用）。

## Parameters

| Parameter        | Type                                                       |
| ---------------- | ---------------------------------------------------------- |
| `metadata`       | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |
| `constraintName` | `string`                                                   |

## Returns

\| [`CompiledExclusionConstraint`](/api/rx/interfaces/CompiledExclusionConstraint.md)
\| `undefined`

约束名匹配的编译结果；没声明过（或编译失败）时为 `undefined`
