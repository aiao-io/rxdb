# RxDBRestoreOptions

Defined in: [rxio/src/backup/backup.interface.ts:146](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup.interface.ts#L146)

恢复选项。

## Extended by

- [`PGliteRestoreOptions`](/api/rxio-adapter-pglite/interfaces/PGliteRestoreOptions.md)
- [`SqliteRestoreOptions`](/api/rxio-adapter-sqlite-core/interfaces/SqliteRestoreOptions.md)

## Properties

### signal? \{#signal\}

```ts
readonly signal?: AbortSignal;
```

Defined in: [rxio/src/backup/backup.interface.ts:148](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup.interface.ts#L148)

在成功提交边界之前取消。
