# SearchBackendId

```ts
type SearchBackendId = 'fts5' | 'pg-tsvector';
```

Defined in: [rxio-plugin-search/src/backend/search-backend.ts:27](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/backend/search-backend.ts#L27)

已实现的搜索后端标识。

- `fts5` —— SQLite FTS5 外部内容虚拟表（`@aiao/rxio-adapter-sqlite-core` 家族）
- `pg-tsvector` —— PostgreSQL 物化 `tsvector` 列 + GIN 索引（`@aiao/rxio-adapter-pglite`）
