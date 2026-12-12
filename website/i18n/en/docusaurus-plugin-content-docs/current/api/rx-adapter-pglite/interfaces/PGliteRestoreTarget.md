# PGliteRestoreTarget

Defined in: [rx-adapter-pglite/src/backup/restore-pglite-database.ts:48](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-pglite/src/backup/restore-pglite-database.ts#L48)

恢复目标：一个**尚未连接**的 RxDB 实例，加上它将来连接时使用的 adapter 选项。

## Remarks

兼容性（结构指纹、扩展、加密认证域）按目标自己的配置判定，所以必须和之后
`new RxDBAdapterPGlite(rxdb, options)` 传入的是同一份选项。

## Properties

### options \{#options\}

```ts
readonly options: PGliteClientOptions;
```

Defined in: [rx-adapter-pglite/src/backup/restore-pglite-database.ts:50](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-pglite/src/backup/restore-pglite-database.ts#L50)

---

### rxdb \{#rxdb\}

```ts
readonly rxdb: RxDB;
```

Defined in: [rx-adapter-pglite/src/backup/restore-pglite-database.ts:49](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-pglite/src/backup/restore-pglite-database.ts#L49)
