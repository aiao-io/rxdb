# PGLITE_EXCLUDED_FILES

```ts
const PGLITE_EXCLUDED_FILES: ReadonlySet<string>;
```

Defined in: [rxio-adapter-pglite/src/backup/pglite-data-dir.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/backup/pglite-data-dir.ts#L21)

不进归档的文件名（任何深度）。

## Remarks

`postmaster.pid` / `postmaster.opts` 是进程运行态，带进目标会让下一次启动误以为有实例在跑；
`pg_internal.init` 是 relcache 缓存，PostgreSQL 启动时会删掉重建，也是官方基础备份明确排除的文件。
