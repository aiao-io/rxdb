# getEntityStorageMetadata()

```ts
function getEntityStorageMetadata(db, entity): EntityMetadata;
```

Defined in: [packages/rx/src/entity/storage-override.ts:113](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/storage-override.ts#L113)

读取当前数据库生效的存储元数据；未配置目标保持原元数据身份。

## Parameters

| Parameter   | Type                                                                                                  |
| ----------- | ----------------------------------------------------------------------------------------------------- |
| `db`        | \{ `config`: `Pick`&lt;[`AiaoRx`](/api/rx/classes/AiaoRx.md)\[`"config"`\], `"entityStorage"`&gt;; \} |
| `db.config` | `Pick`&lt;[`AiaoRx`](/api/rx/classes/AiaoRx.md)\[`"config"`\], `"entityStorage"`&gt;                  |
| `entity`    | [`EntityType`](/api/rx/type-aliases/EntityType.md)                                                    |

## Returns

[`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)
