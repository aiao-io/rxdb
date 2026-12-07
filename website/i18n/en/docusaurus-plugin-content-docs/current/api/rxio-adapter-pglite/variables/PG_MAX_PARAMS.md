# PG_MAX_PARAMS

```ts
const PG_MAX_PARAMS: 65535 = 65535;
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:193](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/pglite.utils.ts#L193)

PostgreSQL 协议单次查询最大参数数量（int16）。
按列数将大批量数据切片，避免 INSERT ... VALUES (...) 超限。
