# transformValueJsToSqlite()

```ts
function transformValueJsToSqlite(value, property): SQLiteCompatibleType | undefined;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.utils.ts:166](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/sqlite-core.utils.ts#L166)

将 JS 类型值转换为 SQLite 兼容类型

## Parameters

| Parameter  | Type                                                                                                                                                                | Description |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `value`    | `unknown`                                                                                                                                                           | JS 值       |
| `property` | \| [`EntityPropertyMetadata`](/api/rxio/type-aliases/EntityPropertyMetadata.md) \| [`KeyValuePropertyMetadata`](/api/rxio/type-aliases/KeyValuePropertyMetadata.md) | 属性元数据  |

## Returns

\| [`SQLiteCompatibleType`](/api/rxio-adapter-sqlite-core/type-aliases/SQLiteCompatibleType.md)
\| `undefined`

SQLite 兼容的值
