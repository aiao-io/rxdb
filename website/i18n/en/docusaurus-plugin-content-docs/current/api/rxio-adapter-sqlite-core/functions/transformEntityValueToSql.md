# transformEntityValueToSql()

```ts
function transformEntityValueToSql(metadata, entity, opts?): Promise<SQLiteEntityData>;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.utils.ts:374](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-core.utils.ts#L374)

将实体值转换为 SQLite 格式

## Parameters

| Parameter  | Type                                                                                            | Description                                                                      |
| ---------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                                    | 实体元数据                                                                       |
| `entity`   | [`EntityData`](/api/rxio/type-aliases/EntityData.md)                                            | 实体对象                                                                         |
| `opts?`    | [`EncryptionContext`](/api/rxio-adapter-sqlite-core/interfaces/EncryptionContext.md) & `object` | 可选加密上下文；当包含 keyring 时，会自动加密 `property.encrypted === true` 的列 |

## Returns

`Promise`&lt;`SQLiteEntityData`&gt;

转换后的实体对象，键为数据库列名

## Remarks

只收两类键：真实外键（`foreignKeyNames` 的属性名或 `foreignKeyColumnNames` 的物理列名），
以及已声明属性（属性名或物理列名）。其余键一律忽略，以 `Id` 结尾的也一样。
