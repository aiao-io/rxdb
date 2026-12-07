# SearchEngine

Defined in: [rxio-plugin-search/src/core/search-engine.ts:75](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/core/search-engine.ts#L75)

由 `createSearchEngine(...)` 返回的 engine 句柄。

## Methods

### search() \{#search\}

```ts
search(query): Promise<ResultWithPenalty[]>;
```

Defined in: [rxio-plugin-search/src/core/search-engine.ts:77](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/core/search-engine.ts#L77)

对单个 collection 执行搜索，返回带 `_prefixPenalty` 的结果供 aggregator 进一步处理。

#### Parameters

| Parameter | Type                                                                           |
| --------- | ------------------------------------------------------------------------------ |
| `query`   | [`SearchEngineQuery`](/api/rxio-plugin-search/interfaces/SearchEngineQuery.md) |

#### Returns

`Promise`&lt;`ResultWithPenalty`[]&gt;
