# MAX_QUERY_TOKENS

```ts
const MAX_QUERY_TOKENS: 256 = 256;
```

Defined in: [rxio-plugin-search/src/core/query-compiler.ts:23](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/core/query-compiler.ts#L23)

单次查询最多保留的 token 数，远低于 SQLite bind / expression 硬上限。
