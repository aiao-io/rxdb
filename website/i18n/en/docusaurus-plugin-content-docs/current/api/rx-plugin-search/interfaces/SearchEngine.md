# SearchEngine

Defined in: [rx-plugin-search/src/core/search-engine.ts:75](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-search/src/core/search-engine.ts#L75)

由 `createSearchEngine(...)` 返回的 engine 句柄。

## Methods

### search() \{#search\}

```ts
search(query): Promise<ResultWithPenalty[]>;
```

Defined in: [rx-plugin-search/src/core/search-engine.ts:77](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-search/src/core/search-engine.ts#L77)

对单个 collection 执行搜索，返回带 `_prefixPenalty` 的结果供 aggregator 进一步处理。

#### Parameters

| Parameter | Type                                                                         |
| --------- | ---------------------------------------------------------------------------- |
| `query`   | [`SearchEngineQuery`](/api/rx-plugin-search/interfaces/SearchEngineQuery.md) |

#### Returns

`Promise`&lt;`ResultWithPenalty`[]&gt;
