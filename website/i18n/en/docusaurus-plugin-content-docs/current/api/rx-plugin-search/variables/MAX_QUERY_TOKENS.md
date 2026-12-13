# MAX_QUERY_TOKENS

```ts
const MAX_QUERY_TOKENS: 256 = 256;
```

Defined in: [packages/rx-plugin-search/src/core/query-compiler.ts:23](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/core/query-compiler.ts#L23)

单次查询最多保留的 token 数，远低于 SQLite bind / expression 硬上限。
