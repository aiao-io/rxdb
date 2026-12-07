# transformEntityValueToSql()

```ts
function transformEntityValueToSql(metadata, entity, opts?): Promise<Record<string, unknown>>;
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:437](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/pglite.utils.ts#L437)

将实体值转换为 SQL 兼容格式

## Parameters

| Parameter  | Type                                                                                       | Description                                                                      |
| ---------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                               | -                                                                                |
| `entity`   | `object`                                                                                   | -                                                                                |
| `opts?`    | [`EncryptionContext`](/api/rxio-adapter-pglite/interfaces/EncryptionContext.md) & `object` | 可选加密上下文；当包含 keyring 时，会自动加密 `property.encrypted === true` 的列 |

## Returns

`Promise`&lt;`Record`&lt;`string`, `unknown`&gt;&gt;
