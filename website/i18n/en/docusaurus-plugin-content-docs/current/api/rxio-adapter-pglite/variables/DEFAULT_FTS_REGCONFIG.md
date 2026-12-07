# DEFAULT_FTS_REGCONFIG

```ts
const DEFAULT_FTS_REGCONFIG: 'simple' = 'simple';
```

Defined in: [rxio-adapter-pglite/src/fts/types.ts:61](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/fts/types.ts#L61)

FTS 默认 PostgreSQL `regconfig`，决定 tokenizer / stopwords / stemmer。

`simple` 不做 stemming，对多语言混合内容最安全；如需中文/英文专门处理，
在调用方覆盖（`buildCreateFtsTableSql(..., { regconfig: 'english' })`）。
