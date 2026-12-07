# findCheckByConstraintName()

```ts
function findCheckByConstraintName(metadata, constraintName): EntityCheckMetadataOptions | undefined;
```

Defined in: [rxio/src/entity/check-constraint.ts:496](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/check-constraint.ts#L496)

按约束名反查实体元数据里声明的 CHECK（漂移比对与违约归一化共用）。

## Parameters

| Parameter        | Type                                                         |
| ---------------- | ------------------------------------------------------------ |
| `metadata`       | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) |
| `constraintName` | `string`                                                     |

## Returns

\| [`EntityCheckMetadataOptions`](/api/rxio/interfaces/EntityCheckMetadataOptions.md)
\| `undefined`

约束名匹配的声明；没声明过（或编译失败）时为 `undefined`
