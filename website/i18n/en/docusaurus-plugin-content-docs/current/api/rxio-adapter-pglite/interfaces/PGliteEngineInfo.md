# PGliteEngineInfo

Defined in: [rxio-adapter-pglite/src/backup/pglite-backup-compat.ts:31](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/backup/pglite-backup-compat.ts#L31)

引擎版本与数据格式兼容键。

## Properties

### compatibility \{#compatibility\}

```ts
readonly compatibility: string;
```

Defined in: [rxio-adapter-pglite/src/backup/pglite-backup-compat.ts:35](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/backup/pglite-backup-compat.ts#L35)

`postgres-<major>`：PostgreSQL 只保证同一大版本内数据目录可互通。

---

### version \{#version\}

```ts
readonly version: string;
```

Defined in: [rxio-adapter-pglite/src/backup/pglite-backup-compat.ts:33](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/backup/pglite-backup-compat.ts#L33)

`SHOW server_version` 的原文。
