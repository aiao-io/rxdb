# compileCheckConstraint()

```ts
function compileCheckConstraint(metadata, check): CompiledCheckConstraint;
```

Defined in: [rx/src/entity/check-constraint.ts:468](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/check-constraint.ts#L468)

编译实体级 CHECK。

## Parameters

| Parameter  | Type                                                                             |
| ---------- | -------------------------------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                       |
| `check`    | [`EntityCheckMetadataOptions`](/api/rx/interfaces/EntityCheckMetadataOptions.md) |

## Returns

[`CompiledCheckConstraint`](/api/rx/interfaces/CompiledCheckConstraint.md)

约束名与规范化表达式；两后端建表 DDL 与漂移比对共用
