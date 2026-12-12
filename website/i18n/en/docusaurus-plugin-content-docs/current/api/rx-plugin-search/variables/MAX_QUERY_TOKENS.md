# MAX_QUERY_TOKENS

```ts
const MAX_QUERY_TOKENS: 256 = 256;
```

Defined in: [rx-plugin-search/src/core/query-compiler.ts:23](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-search/src/core/query-compiler.ts#L23)

单次查询最多保留的 token 数，远低于 SQLite bind / expression 硬上限。
