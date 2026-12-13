# SearchBackendId

```ts
type SearchBackendId = 'fts5' | 'pg-tsvector';
```

Defined in: [packages/rx-plugin-search/src/backend/search-backend.ts:27](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/backend/search-backend.ts#L27)

已实现的搜索后端标识。

- `fts5` —— SQLite FTS5 外部内容虚拟表（`@aiao/rx-adapter-sqlite-core` 家族）
- `pg-tsvector` —— PostgreSQL 物化 `tsvector` 列 + GIN 索引（`@aiao/rx-adapter-pglite`）
