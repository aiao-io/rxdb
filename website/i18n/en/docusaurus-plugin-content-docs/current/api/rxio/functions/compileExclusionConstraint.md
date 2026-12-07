# compileExclusionConstraint()

```ts
function compileExclusionConstraint(metadata, exclusion): CompiledExclusionConstraint;
```

Defined in: [rxio/src/entity/exclusion-constraint.ts:247](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/exclusion-constraint.ts#L247)

编译区间排他声明。

## Parameters

| Parameter   | Type                                                                                       | Description                             |
| ----------- | ------------------------------------------------------------------------------------------ | --------------------------------------- |
| `metadata`  | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                               | `transitionMetadata()` 产出的实体元数据 |
| `exclusion` | [`EntityExclusionMetadataOptions`](/api/rxio/interfaces/EntityExclusionMetadataOptions.md) | 区间排他声明                            |

## Returns

[`CompiledExclusionConstraint`](/api/rxio/interfaces/CompiledExclusionConstraint.md)

确定性约束名、相等列与区间维

## Throws

[RxDBError](/api/rxio/classes/RxDBError.md) 相等列 / 区间维为空、列不存在或类型不符、`bounds` 非法、
同一列重复出现、`name` 不合 `[a-z][a-z0-9_]*` 或整名超 63 字节时（AC#15）
