# compileConditionalUniqueIndex()

```ts
function compileConditionalUniqueIndex(metadata, index): CompiledConditionalUniqueIndex;
```

Defined in: [rxio/src/entity/conditional-unique-index.ts:64](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/conditional-unique-index.ts#L64)

编译条件唯一索引。

## Parameters

| Parameter  | Type                                                                               | Description                             |
| ---------- | ---------------------------------------------------------------------------------- | --------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                       | `transitionMetadata()` 产出的实体元数据 |
| `index`    | [`EntityIndexMetadataOptions`](/api/rxio/interfaces/EntityIndexMetadataOptions.md) | 声明了 `where` 的索引                   |

## Returns

[`CompiledConditionalUniqueIndex`](/api/rxio/interfaces/CompiledConditionalUniqueIndex.md)

确定性索引名、物理列与 where 谓词

## Throws

[RxDBError](/api/rxio/classes/RxDBError.md) 没有 `unique`、列不存在、where 不在单行白名单内、
索引 `name` 不合 `[a-z][a-z0-9_]*` 或整名超 63 字节时（AC#9 / AC#15）
