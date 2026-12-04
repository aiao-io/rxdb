# RxDBRestoreOptions

Defined in: [rx/src/backup/backup.interface.ts:146](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/backup/backup.interface.ts#L146)

恢复选项。

## Extended by

- [`PGliteRestoreOptions`](/api/rx-adapter-pglite/interfaces/PGliteRestoreOptions.md)
- [`SqliteRestoreOptions`](/api/rx-adapter-sqlite-core/interfaces/SqliteRestoreOptions.md)

## Properties

### signal? \{#signal\}

```ts
readonly signal?: AbortSignal;
```

Defined in: [rx/src/backup/backup.interface.ts:148](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/backup/backup.interface.ts#L148)

在成功提交边界之前取消。
