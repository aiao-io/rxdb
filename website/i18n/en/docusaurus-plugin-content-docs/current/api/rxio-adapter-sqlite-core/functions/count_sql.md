# count_sql()

```ts
function count_sql(adapter, metadata, options): GenerateSqlResult;
```

Defined in: [rxio-adapter-sqlite-core/src/query/count\_sql.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/query/count_sql.ts#L33)

生成 count 查询

## Parameters

| Parameter  | Type                                                                                                                         |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `adapter`  | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md)                                    |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                                                                 |
| `options`  | [`CountOptions`](/api/rxio/interfaces/CountOptions.md)&lt;[`EntityType`](/api/rxio/type-aliases/EntityType.md), `object`&gt; |

## Returns

[`GenerateSqlResult`](/api/rxio-adapter-sqlite-core/interfaces/GenerateSqlResult.md)

## Remarks

给了 `groupBy` 时数的是分组个数：子查询先筛行、分组，外层再数有几组。
