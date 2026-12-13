# PG_MAX_PARAMS

```ts
const PG_MAX_PARAMS: 65535 = 65535;
```

Defined in: [packages/rx-adapter-pglite/src/pglite.utils.ts:206](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.utils.ts#L206)

PostgreSQL 协议单次查询最大参数数量（int16）。
按列数将大批量数据切片，避免 INSERT ... VALUES (...) 超限。
