# validateEncryptedQuery()

```ts
function validateEncryptedQuery(metadata, args, resolveEntity?, normalizeField?): void;
```

Defined in: [rxio-adapter-encrypted/src/validate-encrypted-query.ts:17](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-encrypted/src/validate-encrypted-query.ts#L17)

把 RxDB 查询参数映射到通用加密查询校验器。

`resolveEntity` 用于关系路径，`normalizeField` 用于 adapter 自己引入的字段别名。
无法解析的带点路径会 fail-closed；普通未加密字段不受影响。

## Parameters

| Parameter          | Type                                                                                                                                                                                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `metadata`         | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                                                                                                                                                                  |
| `args`             | \{ `groupBy?`: readonly `string`[]; `orderBy?`: readonly [`OrderBy`](/api/rxio/interfaces/OrderBy.md)&lt;`string`&gt;[]; `projection?`: readonly `string`[]; `where?`: [`RuleGroup`](/api/rxio/type-aliases/RuleGroup.md); \} |
| `args.groupBy?`    | readonly `string`[]                                                                                                                                                                                                           |
| `args.orderBy?`    | readonly [`OrderBy`](/api/rxio/interfaces/OrderBy.md)&lt;`string`&gt;[]                                                                                                                                                       |
| `args.projection?` | readonly `string`[]                                                                                                                                                                                                           |
| `args.where?`      | [`RuleGroup`](/api/rxio/type-aliases/RuleGroup.md)                                                                                                                                                                            |
| `resolveEntity?`   | [`EncryptedEntityResolver`](/api/rxio-adapter-encrypted/type-aliases/EncryptedEntityResolver.md)                                                                                                                              |
| `normalizeField?`  | `EncryptedFieldPathNormalizer`                                                                                                                                                                                                |

## Returns

`void`

## Throws

[EncryptedQueryError](/api/rxio-adapter-encrypted/classes/EncryptedQueryError.md) 查询命中加密列或跨层路径无法可靠解析
