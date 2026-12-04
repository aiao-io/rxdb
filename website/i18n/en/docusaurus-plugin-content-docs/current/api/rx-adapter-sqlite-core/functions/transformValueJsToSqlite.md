# transformValueJsToSqlite()

```ts
function transformValueJsToSqlite(value, property): SQLiteCompatibleType | undefined;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts:166](https://github.com/aiao-io/rxdb/blob/b5232040240cf1ccfbab0ebf9ba882a4af8268a0/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L166)

Converts JS typed values to SQLite-compatible types

## Parameters

| Parameter  | Type                                                                                                                                                              | Description       |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| `value`    | `unknown`                                                                                                                                                         | JS value          |
| `property` | \| [`EntityPropertyMetadata`](../../rx/type-aliases/EntityPropertyMetadata.md) \| [`KeyValuePropertyMetadata`](../../rx/type-aliases/KeyValuePropertyMetadata.md) | Property metadata |

## Returns

\| [`SQLiteCompatibleType`](../type-aliases/SQLiteCompatibleType.md)
\| `undefined`

SQLite-compatible value
