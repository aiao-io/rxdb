# checkConstraintName()

```ts
function checkConstraintName(metadata, check): string;
```

Defined in: [rxio/src/entity/check-constraint.ts:450](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/check-constraint.ts#L450)

生成确定性约束名：`ck_<表名>_<作者 name>_<规范化表达式 8 位哈希>`。

## Parameters

| Parameter  | Type                                                                               |
| ---------- | ---------------------------------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                       |
| `check`    | [`EntityCheckMetadataOptions`](/api/rxio/interfaces/EntityCheckMetadataOptions.md) |

## Returns

`string`

## Throws

[RxDBError](/api/rxio/classes/RxDBError.md) 作者 `name` 不合 `[a-z][a-z0-9_]*`、或整名超 63 UTF-8 字节时（AC#15）
