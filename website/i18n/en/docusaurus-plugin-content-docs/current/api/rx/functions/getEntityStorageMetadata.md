# getEntityStorageMetadata()

```ts
function getEntityStorageMetadata(db, entity): EntityMetadata;
```

Defined in: [rx/src/entity/storage-override.ts:113](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/storage-override.ts#L113)

读取当前数据库生效的存储元数据；未配置目标保持原元数据身份。

## Parameters

| Parameter   | Type                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------- |
| `db`        | \{ `config`: `Pick`&lt;[`RxDB`](/api/rx/classes/RxDB.md)\[`"config"`\], `"entityStorage"`&gt;; \} |
| `db.config` | `Pick`&lt;[`RxDB`](/api/rx/classes/RxDB.md)\[`"config"`\], `"entityStorage"`&gt;                  |
| `entity`    | [`EntityType`](/api/rx/type-aliases/EntityType.md)                                                |

## Returns

[`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)
