# compileCheckConstraint()

```ts
function compileCheckConstraint(metadata, check): CompiledCheckConstraint;
```

Defined in: [packages/rx/src/entity/check-constraint.ts:468](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/check-constraint.ts#L468)

编译实体级 CHECK。

## Parameters

| Parameter  | Type                                                                             |
| ---------- | -------------------------------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                       |
| `check`    | [`EntityCheckMetadataOptions`](/api/rx/interfaces/EntityCheckMetadataOptions.md) |

## Returns

[`CompiledCheckConstraint`](/api/rx/interfaces/CompiledCheckConstraint.md)

约束名与规范化表达式；两后端建表 DDL 与漂移比对共用
