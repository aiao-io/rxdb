# getEntityStorageMetadata()

```ts
function getEntityStorageMetadata(db, entity): EntityMetadata;
```

Defined in: [rx/src/entity/storage-override.ts:113](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/entity/storage-override.ts#L113)

读取当前数据库生效的存储元数据；未配置目标保持原元数据身份。

## Parameters

| Parameter   | Type                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------- |
| `db`        | \{ `config`: `Pick`&lt;[`RxDB`](/api/rx/classes/RxDB.md)\[`"config"`\], `"entityStorage"`&gt;; \} |
| `db.config` | `Pick`&lt;[`RxDB`](/api/rx/classes/RxDB.md)\[`"config"`\], `"entityStorage"`&gt;                  |
| `entity`    | [`EntityType`](/api/rx/type-aliases/EntityType.md)                                                |

## Returns

[`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)
