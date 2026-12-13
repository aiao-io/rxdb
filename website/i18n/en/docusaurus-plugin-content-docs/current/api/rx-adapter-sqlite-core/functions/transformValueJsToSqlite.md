# transformValueJsToSqlite()

```ts
function transformValueJsToSqlite(value, property): SQLiteCompatibleType | undefined;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts:168](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L168)

将 JS 类型值转换为 SQLite 兼容类型

## Parameters

| Parameter  | Type                                                                                                                                                            | Description |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `value`    | `unknown`                                                                                                                                                       | JS 值       |
| `property` | \| [`EntityPropertyMetadata`](/api/rx/type-aliases/EntityPropertyMetadata.md) \| [`KeyValuePropertyMetadata`](/api/rx/type-aliases/KeyValuePropertyMetadata.md) | 属性元数据  |

## Returns

\| [`SQLiteCompatibleType`](/api/rx-adapter-sqlite-core/type-aliases/SQLiteCompatibleType.md)
\| `undefined`

SQLite 兼容的值
