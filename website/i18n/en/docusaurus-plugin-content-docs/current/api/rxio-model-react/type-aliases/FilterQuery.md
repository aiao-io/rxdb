# FilterQuery

```ts
type FilterQuery = object;
```

Defined in: [rxio-model/dist/entity-list/types.d.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-list/types.d.ts#L21)

筛选查询结构（与用户筛选条件做 AND 合并）。

## Properties

| Property                                      | Type              | Defined in                                         |
| --------------------------------------------- | ----------------- | -------------------------------------------------- |
| <a id="property-combinator"></a> `combinator` | `"and"` \| `"or"` | packages/rxio-model/dist/entity-list/types.d.ts:22 |
| <a id="property-rules"></a> `rules`           | `unknown`[]       | packages/rxio-model/dist/entity-list/types.d.ts:23 |
