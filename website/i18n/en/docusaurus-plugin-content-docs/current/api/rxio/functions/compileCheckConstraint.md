# compileCheckConstraint()

```ts
function compileCheckConstraint(metadata, check): CompiledCheckConstraint;
```

Defined in: [rxio/src/entity/check-constraint.ts:468](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/check-constraint.ts#L468)

编译实体级 CHECK。

## Parameters

| Parameter  | Type                                                                               |
| ---------- | ---------------------------------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                       |
| `check`    | [`EntityCheckMetadataOptions`](/api/rxio/interfaces/EntityCheckMetadataOptions.md) |

## Returns

[`CompiledCheckConstraint`](/api/rxio/interfaces/CompiledCheckConstraint.md)

约束名与规范化表达式；两后端建表 DDL 与漂移比对共用
