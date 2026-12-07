# MAX_TOKEN_LENGTH

```ts
const MAX_TOKEN_LENGTH: 256 = 256;
```

Defined in: [rxio-plugin-search/src/core/query-compiler.ts:25](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/query-compiler.ts#L25)

单个 token 最大 UTF-16 code unit 数，避免超长 phrase 压垮 FTS tokenizer。
