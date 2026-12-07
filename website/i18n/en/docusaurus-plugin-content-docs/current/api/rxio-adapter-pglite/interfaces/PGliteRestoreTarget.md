# PGliteRestoreTarget

Defined in: [rxio-adapter-pglite/src/backup/restore-pglite-database.ts:47](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/backup/restore-pglite-database.ts#L47)

恢复目标：一个**尚未连接**的 RxDB 实例，加上它将来连接时使用的 adapter 选项。

## Remarks

兼容性（结构指纹、扩展、加密认证域）按目标自己的配置判定，所以必须和之后
`new RxDBAdapterPGlite(rxdb, options)` 传入的是同一份选项。

## Properties

### options \{#options\}

```ts
readonly options: PGliteClientOptions;
```

Defined in: [rxio-adapter-pglite/src/backup/restore-pglite-database.ts:49](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/backup/restore-pglite-database.ts#L49)

---

### rxdb \{#rxdb\}

```ts
readonly rxdb: RxDB;
```

Defined in: [rxio-adapter-pglite/src/backup/restore-pglite-database.ts:48](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/backup/restore-pglite-database.ts#L48)
