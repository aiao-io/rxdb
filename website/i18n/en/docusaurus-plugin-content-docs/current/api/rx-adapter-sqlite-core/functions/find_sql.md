# find_sql()

```ts
function find_sql(adapter, metadata, options): GenerateSqlResult;
```

Defined in: [rx-adapter-sqlite-core/src/query/find\_sql.ts:13](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/query/find_sql.ts#L13)

生成 find 查询

## Parameters

| Parameter  | Type                                                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------------------------------------- |
| `adapter`  | [`RxDBAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md)                                |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                                                             |
| `options`  | [`FindOptions`](/api/rx/interfaces/FindOptions.md)&lt;[`EntityType`](/api/rx/type-aliases/EntityType.md), `object`&gt; |

## Returns

[`GenerateSqlResult`](/api/rx-adapter-sqlite-core/interfaces/GenerateSqlResult.md)
