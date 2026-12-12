# transformEntityValueSqliteToJs()

```ts
function transformEntityValueSqliteToJs<T>(metadata, entity): T;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-core.utils.ts:797](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L797)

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
