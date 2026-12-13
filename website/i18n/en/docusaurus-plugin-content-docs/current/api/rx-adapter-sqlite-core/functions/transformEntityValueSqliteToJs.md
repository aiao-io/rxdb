# transformEntityValueSqliteToJs()

```ts
function transformEntityValueSqliteToJs<T>(metadata, entity): T;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts:798](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L798)

将 SQLite 实体值转换为 JS 对象值

## Type Parameters

| Type Parameter                                       | Default type                                       |
| ---------------------------------------------------- | -------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ `object` | [`EntityData`](/api/rx/type-aliases/EntityData.md) |

## Parameters

| Parameter  | Type                                                       | Description              |
| ---------- | ---------------------------------------------------------- | ------------------------ |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) | 实体元数据               |
| `entity`   | [`EntityData`](/api/rx/type-aliases/EntityData.md)         | 实体对象，键为数据库列名 |

## Returns

`T`

转换后的实体对象，键为 JS 属性名
