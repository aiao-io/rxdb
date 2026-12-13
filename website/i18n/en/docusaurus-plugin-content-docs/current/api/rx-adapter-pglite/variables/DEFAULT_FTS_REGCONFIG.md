# DEFAULT_FTS_REGCONFIG

```ts
const DEFAULT_FTS_REGCONFIG: 'simple' = 'simple';
```

Defined in: [rx-adapter-pglite/src/fts/types.ts:61](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-pglite/src/fts/types.ts#L61)

FTS 默认 PostgreSQL `regconfig`，决定 tokenizer / stopwords / stemmer。

`simple` 不做 stemming，对多语言混合内容最安全；如需中文/英文专门处理，
在调用方覆盖（`buildCreateFtsTableSql(..., { regconfig: 'english' })`）。
