# FilterQuery

```ts
type FilterQuery = object;
```

Defined in: [rxio-model/dist/entity-list/types.d.ts:21](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-list/types.d.ts#L21)

筛选查询结构（与用户筛选条件做 AND 合并）。

## Properties

| Property                                      | Type              | Defined in                                         |
| --------------------------------------------- | ----------------- | -------------------------------------------------- |
| <a id="property-combinator"></a> `combinator` | `"and"` \| `"or"` | packages/rxio-model/dist/entity-list/types.d.ts:22 |
| <a id="property-rules"></a> `rules`           | `unknown`[]       | packages/rxio-model/dist/entity-list/types.d.ts:23 |
