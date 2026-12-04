# MAX_TOKEN_LENGTH

```ts
const MAX_TOKEN_LENGTH: 256 = 256;
```

Defined in: [rx-plugin-search/src/core/query-compiler.ts:25](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-plugin-search/src/core/query-compiler.ts#L25)

单个 token 最大 UTF-16 code unit 数，避免超长 phrase 压垮 FTS tokenizer。
