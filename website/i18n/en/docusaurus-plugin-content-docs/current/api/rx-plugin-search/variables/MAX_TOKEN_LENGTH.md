# MAX_TOKEN_LENGTH

```ts
const MAX_TOKEN_LENGTH: 256 = 256;
```

Defined in: [rx-plugin-search/src/core/query-compiler.ts:25](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-search/src/core/query-compiler.ts#L25)

单个 token 最大 UTF-16 code unit 数，避免超长 phrase 压垮 FTS tokenizer。
