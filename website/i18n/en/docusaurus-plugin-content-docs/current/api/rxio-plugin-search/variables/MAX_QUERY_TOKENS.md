# MAX_QUERY_TOKENS

```ts
const MAX_QUERY_TOKENS: 256 = 256;
```

Defined in: [rxio-plugin-search/src/core/query-compiler.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/query-compiler.ts#L23)

单次查询最多保留的 token 数，远低于 SQLite bind / expression 硬上限。
