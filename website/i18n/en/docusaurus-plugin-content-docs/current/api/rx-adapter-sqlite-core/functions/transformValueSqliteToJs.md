# transformValueSqliteToJs()

```ts
function transformValueSqliteToJs(value, property): unknown;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts:231](https://github.com/aiao-io/rxdb/blob/b5232040240cf1ccfbab0ebf9ba882a4af8268a0/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L231)

Converts SQLite typed values to JS types

## Parameters

| Parameter  | Type                                                                                                                                                              | Description              |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| `value`    | `unknown`                                                                                                                                                         | SQLite-typed value       |
| `property` | \| [`EntityPropertyMetadata`](../../rx/type-aliases/EntityPropertyMetadata.md) \| [`KeyValuePropertyMetadata`](../../rx/type-aliases/KeyValuePropertyMetadata.md) | Entity property metadata |

## Returns

`unknown`

JS-typed value
