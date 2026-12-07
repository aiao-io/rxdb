# findExclusionByConstraintName()

```ts
function findExclusionByConstraintName(metadata, constraintName): CompiledExclusionConstraint | undefined;
```

Defined in: [rxio/src/entity/exclusion-constraint.ts:288](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/exclusion-constraint.ts#L288)

按约束名反查实体元数据里声明的区间排他（违约归一化用）。

## Parameters

| Parameter        | Type                                                         |
| ---------------- | ------------------------------------------------------------ |
| `metadata`       | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) |
| `constraintName` | `string`                                                     |

## Returns

\| [`CompiledExclusionConstraint`](/api/rxio/interfaces/CompiledExclusionConstraint.md)
\| `undefined`

约束名匹配的编译结果；没声明过（或编译失败）时为 `undefined`
